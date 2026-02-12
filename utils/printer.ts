
import { RestaurantSettings, Order } from '../types';

// أوامر ESC/POS الأساسية
const ESC = 0x1b;
const GS = 0x1d;
const commands = {
  init: [ESC, 0x40],
  cut: [GS, 0x56, 0x00],
  alignCenter: [ESC, 0x61, 0x01],
  alignRight: [ESC, 0x61, 0x02],
  lineSpacing: [ESC, 0x33, 0x00], // تصفير المسافة بين الأسطر لدمج الصور
};

export class ThermalPrinter {
  private device: any = null;
  private characteristic: any = null; // للبلوتوث
  private port: any = null; // للـ USB/Serial
  private writer: any = null;

  async connectBluetooth() {
    try {
      this.device = await (navigator as any).bluetooth.requestDevice({
        filters: [{ services: ['000018f0-0000-1000-8000-00805f9b34fb'] }],
        optionalServices: ['e7810400-8504-4f30-a241-348247000b9a']
      });
      const server = await this.device.gatt.connect();
      const service = await server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
      this.characteristic = await service.getCharacteristic('00002af1-0000-1000-8000-00805f9b34fb');
      return this.device.name;
    } catch (e) {
      console.error('Bluetooth connection failed', e);
      throw e;
    }
  }

  async connectUSB() {
    try {
      this.port = await (navigator as any).serial.requestPort();
      await this.port.open({ baudRate: 9600 });
      this.writer = this.port.writable.getWriter();
      return "طابعة USB متصلة";
    } catch (e) {
      console.error('Serial connection failed', e);
      throw e;
    }
  }

  private async sendData(data: Uint8Array) {
    if (this.characteristic) {
      // إرسال البيانات عبر البلوتوث (بتقسيمها إذا كانت كبيرة)
      const chunkSize = 20;
      for (let i = 0; i < data.length; i += chunkSize) {
        await this.characteristic.writeValue(data.slice(i, i + chunkSize));
      }
    } else if (this.writer) {
      await this.writer.write(data);
    } else {
      throw new Error("لا توجد طابعة متصلة");
    }
  }

  // تحويل صورة Logo (base64) إلى Bitmap للطابعة الحرارية
  private async renderLogoToBitmap(logoBase64: string, maxWidth: number = 384): Promise<Uint8Array | null> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = maxWidth / img.width;
        canvas.width = maxWidth;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(null); return; }
        
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        resolve(this.processImageData(imageData));
      };
      img.onerror = () => resolve(null);
      img.src = logoBase64;
    });
  }

  // تحويل نص عربي إلى صورة Bitmap لضمان جودة الخط والـ RTL
  private async renderArabicToBitmap(text: string, fontSize: number = 24, bold: boolean = false, width: number = 384): Promise<Uint8Array | null> {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, 100);
    ctx.fillStyle = 'black';
    ctx.font = `${bold ? 'bold' : ''} ${fontSize}px "Cairo"`;
    ctx.textAlign = 'center'; // جعل الترويسة في المنتصف
    ctx.textBaseline = 'top';
    
    // رسم النص في المنتصف
    ctx.fillText(text, width / 2, 0);

    const imageData = ctx.getImageData(0, 0, width, fontSize + 10);
    return this.processImageData(imageData);
  }

  private processImageData(imageData: ImageData): Uint8Array {
    const width = imageData.width;
    const height = imageData.height;
    const pixels = imageData.data;
    const data = [];

    // ESC/POS Image command: GS v 0 m xL xH yL yH d1...dk
    data.push(0x1d, 0x76, 0x30, 0x00);
    data.push((width / 8) & 0xff, ((width / 8) >> 8) & 0xff);
    data.push(height & 0xff, (height >> 8) & 0xff);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x += 8) {
        let byte = 0;
        for (let b = 0; b < 8; b++) {
          const idx = ((y * width) + (x + b)) * 4;
          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b_val = pixels[idx + 2];
          const luminance = (0.299 * r + 0.587 * g + 0.114 * b_val);
          if (luminance < 128) byte |= (0x80 >> b);
        }
        data.push(byte);
      }
    }
    return new Uint8Array(data);
  }

  async printReceipt(order: Order, settings: RestaurantSettings) {
    const data = [];
    data.push(...commands.init);
    await this.sendData(new Uint8Array(data));

    // 1. طباعة اللوجو في الأعلى
    if (settings.logo) {
      const logoImg = await this.renderLogoToBitmap(settings.logo);
      if (logoImg) await this.sendData(logoImg);
    }

    // 2. طباعة اسم المطعم
    const headerImg = await this.renderArabicToBitmap(settings.name, 32, true);
    if (headerImg) await this.sendData(headerImg);
    
    // 3. طباعة رقم الهاتف
    const phoneImg = await this.renderArabicToBitmap(`هاتف: ${settings.phone}`, 22, true);
    if (phoneImg) await this.sendData(phoneImg);

    // 4. طباعة العنوان
    const addressImg = await this.renderArabicToBitmap(settings.address, 18);
    if (addressImg) await this.sendData(addressImg);

    // تفاصيل الأصناف
    for (const item of order.items) {
      const itemImg = await this.renderArabicToBitmap(`${item.name} x ${item.quantity} : ${item.price * item.quantity}`, 18);
      if (itemImg) await this.sendData(itemImg);
    }

    // المجموع
    const totalImg = await this.renderArabicToBitmap(`الإجمالي: ${order.total} ${settings.currency}`, 28, true);
    if (totalImg) await this.sendData(totalImg);

    // قطع الورق
    await this.sendData(new Uint8Array(commands.cut));
  }
}

export const printerService = new ThermalPrinter();
