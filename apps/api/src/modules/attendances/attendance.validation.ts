import z from "zod";

export const scanQrSchema = z.object({
  body: z.object({
    qrCodeString: z.string('QR Code tidak terbaca atau kosong.'),
  }),
});