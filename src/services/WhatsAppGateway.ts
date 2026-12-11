// TODO: implementação original ausente. Stub: nenhuma mensagem é enviada.
export class WhatsAppGateway {
  constructor(public vendorId: string) {}

  async sendText(phone: string, _message: string): Promise<{ success: boolean }> {
    console.warn(`[WhatsAppGateway:stub] sendText para ${phone} ignorado (vendor ${this.vendorId})`);
    return { success: false };
  }
}
