// TODO: implementação original ausente. Stub: nenhum fluxo é executado.
export class FlowEngineService {
  constructor(public vendorId: string) {}

  async startFlowForContact(_contact: any, _flow: any, _connectionId?: string): Promise<void> {
    console.warn(`[FlowEngineService:stub] startFlowForContact ignorado (vendor ${this.vendorId})`);
  }
}
