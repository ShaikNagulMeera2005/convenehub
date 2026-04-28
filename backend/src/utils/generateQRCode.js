import QRCode from 'qrcode';

export const createTicketQRCode = async (payload) => {
  try {
    const {
    ticketId,
    ticketNumber
  } = payload;

  const textPayload = ticketId
    ? `ticketId:${ticketId}`
    : ticketNumber
      ? `ticketNumber:${ticketNumber}`
      : JSON.stringify(payload);
    return await QRCode.toDataURL(textPayload);
  } catch (error) {
    throw new Error('Failed to generate QR code');
  }
};
