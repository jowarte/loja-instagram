"use client";

import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, { 
  addEdge, 
  Background, 
  Panel,
  MiniMap,
  Connection, 
  Edge, 
  Node,
  useNodesState,
  useEdgesState,
  MarkerType,
  BackgroundVariant,
  useReactFlow,
  useViewport,
  ReactFlowProvider
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Copy, Trash2, AlertTriangle, ZoomIn, ZoomOut, Maximize2, Map } from 'lucide-react';

import { TextNode } from './nodes/TextNode';
import { AINode } from './nodes/AINode';
import { ConditionalNode } from './nodes/ConditionalNode';
import MediaNode from "./nodes/MediaNode";
import { PixNode } from './nodes/PixNode';
import { SchedulingNode } from './nodes/SchedulingNode';
import { PixelNode } from './nodes/PixelNode';
import { InteractiveNode } from './nodes/InteractiveNode';
import { AwaitingResponseNode } from './nodes/AwaitingResponseNode';
import { FlowConnectionNode } from './nodes/FlowConnectionNode';
import { NotificationNode } from './nodes/NotificationNode';
import { GoogleSheetsNode } from './nodes/GoogleSheetsNode';
import { ABTestNode } from './nodes/ABTestNode';
import { ValidatorNode } from './nodes/ValidatorNode';
import { APIRequestNode } from './nodes/APIRequestNode';
import { TransferNode } from './nodes/TransferNode';
import { AgendaNode } from './nodes/AgendaNode';
import { MusicNode } from './nodes/MusicNode';
import { CRMNode } from './nodes/CRMNode';
import CallNode from './nodes/CallNode';
import InputNode from './nodes/InputNode';
import VideoCallNode from './nodes/VideoCallNode';

const nodeTypes = {
  textNode: TextNode,
  aiNode: AINode,
  conditionalNode: ConditionalNode,
  mediaNode: MediaNode,
  pixNode: PixNode,
  schedulingNode: SchedulingNode,
  pixelNode: PixelNode,
  interactiveNode: InteractiveNode,
  awaitingResponseNode: AwaitingResponseNode,
  flowConnectionNode: FlowConnectionNode,
  notificationNode: NotificationNode,
  googleSheetsNode: GoogleSheetsNode,
  abTestNode: ABTestNode,
  validatorNode: ValidatorNode,
  apiRequestNode: APIRequestNode,
  transferNode: TransferNode,
  agendaNode: AgendaNode,
  musicNode: MusicNode,
  crmNode: CRMNode,
  callNode: CallNode,
  inputNode: InputNode,
  videoCallNode: VideoCallNode,
};

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'textNode',
    data: { label: 'Olá! Sou o assistente da Noé. Como posso ajudar?' },
    position: { x: 100, y: 100 },
  },
  {
    id: '2',
    type: 'aiNode',
    data: { label: 'Processador AI' },
    position: { x: 500, y: 150 },
  },
];

const initialEdges: Edge[] = [
  { 
    id: 'e1-2', 
    source: '1', 
    target: '2', 
    animated: true, 
    markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
    style: { stroke: '#3b82f6', strokeWidth: 2 }
  },
];

import { NodeEditorDrawer } from './NodeEditorDrawer';

export interface FlowBuilderRef {
  addNode: (type: string) => void;
  getNodes: () => Node[];
  getEdges: () => Edge[];
}

interface FlowBuilderProps {
  onInit?: (ref: FlowBuilderRef) => void;
  initialData?: any;
  focusNodeId?: string | null;
}

function CanvasControls({ showMiniMap, setShowMiniMap }: { showMiniMap: boolean; setShowMiniMap: React.Dispatch<React.SetStateAction<boolean>> }) {
  const { zoomIn, zoomOut, fitView, zoomTo } = useReactFlow();
  const { zoom } = useViewport();
  const zoomPercent = Math.round((zoom || 1) * 100);

  return (
    <Panel position="bottom-right" className="!m-4 !mb-4 flex items-center gap-1 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800/80 p-1.5 rounded-2xl shadow-2xl z-40 select-none">
      <button
        type="button"
        onClick={() => zoomOut({ duration: 250 })}
        className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-xl transition-all active:scale-95"
        title="Diminuir Zoom (-)"
      >
        <ZoomOut className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={() => zoomTo(1, { duration: 300 })}
        className="px-2.5 py-1 text-xs font-mono font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/80 rounded-lg transition-all active:scale-95"
        title="Clique para redefinir o zoom para 100%"
      >
        {zoomPercent}%
      </button>

      <button
        type="button"
        onClick={() => zoomIn({ duration: 250 })}
        className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-xl transition-all active:scale-95"
        title="Aumentar Zoom (+)"
      >
        <ZoomIn className="w-4 h-4" />
      </button>

      <div className="w-[1px] h-4 bg-zinc-800 mx-1" />

      <button
        type="button"
        onClick={() => fitView({ padding: 0.2, duration: 500, minZoom: 0.02, maxZoom: 1 })}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 hover:text-blue-300 border border-blue-500/20 rounded-xl transition-all font-medium text-xs shadow-sm active:scale-95"
        title="Enquadrar e ver todo o fluxo na tela"
      >
        <Maximize2 className="w-3.5 h-3.5" />
        <span className="text-[11px] font-bold">Ver Tudo</span>
      </button>

      <button
        type="button"
        onClick={() => setShowMiniMap(prev => !prev)}
        className={`p-2 rounded-xl border transition-all active:scale-95 ${
          showMiniMap 
            ? 'bg-purple-600/20 text-purple-300 border-purple-500/30' 
            : 'text-zinc-400 hover:text-white hover:bg-zinc-800/80 border-transparent'
        }`}
        title={showMiniMap ? "Ocultar Mini-Mapa" : "Mostrar Mini-Mapa"}
      >
        <Map className="w-4 h-4" />
      </button>
    </Panel>
  );
}

function FlowBuilderInner({ onInit, initialData, focusNodeId }: FlowBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { setCenter, getViewport, fitView } = useReactFlow();

  const [menuVisible, setMenuVisible] = useState(false);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
  const [contextNode, setContextNode] = useState<Node | null>(null);
  const [showMiniMap, setShowMiniMap] = useState(false);

  const deleteNode = useCallback((id: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== id));
    setEdges((eds) => eds.filter((edge) => edge.source !== id && edge.target !== id));
    setIsDrawerOpen(false);
    setMenuVisible(false);
  }, [setNodes, setEdges]);

  // Carregar dados iniciais e focar no nó se necessário
  useEffect(() => {
    if (initialData && initialData.nodes && initialData.edges) {
      const nodesWithDelete = initialData.nodes.map((n: any) => ({
        ...n,
        data: {
          ...n.data,
          onDelete: () => deleteNode(n.id)
        }
      }));

      setNodes(nodesWithDelete);
      setEdges(initialData.edges);

      if (focusNodeId) {
        const targetNode = initialData.nodes.find((n: any) => n.id === focusNodeId);
        if (targetNode) {
          setTimeout(() => {
             setCenter(targetNode.position.x + 100, targetNode.position.y + 100, { zoom: 1.2, duration: 800 });
             setNodes(nds => nds.map(n => n.id === focusNodeId ? { ...n, selected: true } : n));
          }, 500);
        }
      } else {
        // Enquadra perfeitamente todo o fluxo na tela assim que os dados carregam
        setTimeout(() => {
          fitView({ padding: 0.2, duration: 600, minZoom: 0.02, maxZoom: 1 });
        }, 300);
      }
    } else {
        // Se não houver dados iniciais, garantir que os nós padrão tenham onDelete
        setNodes(nds => nds.map(n => ({
            ...n,
            data: { ...n.data, onDelete: () => deleteNode(n.id) }
        })));
    }
  }, [initialData, focusNodeId, setCenter, deleteNode, setNodes, setEdges, fitView]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ 
      ...params, 
      animated: true, 
      style: { stroke: '#3f3f46', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#3f3f46' }
    }, eds)),
    [setEdges]
  );

  const duplicateNode = useCallback((node: Node) => {
    const id = `${node.type}-${Date.now()}`;
    const newNode: Node = {
      ...node,
      id,
      position: { x: node.position.x + 40, y: node.position.y + 40 },
      data: { 
        ...node.data, 
        onDelete: () => deleteNode(id) 
      },
      selected: false,
    };
    setNodes((nds) => nds.concat(newNode));
    setMenuVisible(false);
  }, [setNodes, deleteNode]);

  const addNode = useCallback((type: string, extraData: any = {}) => {
    const id = `${type}-${Date.now()}`;
    
    // Calcula a posição do novo nó no centro visível atual da tela
    let position = { x: 250, y: 250 };
    try {
      const { x, y, zoom } = getViewport();
      const width = typeof window !== 'undefined' ? window.innerWidth * 0.4 : 500;
      const height = typeof window !== 'undefined' ? window.innerHeight * 0.4 : 300;
      position = {
        x: (width - x) / zoom,
        y: (height - y) / zoom,
      };
    } catch (e) {
      console.warn("Erro ao obter viewport do React Flow:", e);
    }

    const newNode: Node = {
      id,
      type,
      position,
      data: { 
        label: type === 'aiNode' ? 'Processamento AI' : (type === 'textNode' ? 'Nova Mensagem' : 'Condição'),
        provider: 'google',
        prompt: '',
        onDelete: () => deleteNode(id),
        ...extraData
      },
    };
    setNodes((nds) => nds.concat(newNode));
  }, [setNodes, deleteNode, getViewport]);

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setIsDrawerOpen(true);
    setMenuVisible(false);
  }, []);

  const onNodeContextMenu = useCallback((event: React.MouseEvent, node: Node) => {
    event.preventDefault();
    setContextNode(node);
    setMenuPos({ x: event.clientX, y: event.clientY });
    setMenuVisible(true);
  }, []);

  const onPaneClick = useCallback(() => {
    setMenuVisible(false);
  }, []);

  const onSaveNode = useCallback((nodeId: string, newData: any) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...newData, onDelete: node.data.onDelete } };
        }
        return node;
      })
    );
    setIsDrawerOpen(false);
  }, [setNodes]);

  useEffect(() => {
    if (onInit) {
      onInit({
        addNode,
        getNodes: () => nodes.map(node => {
          const { onDelete, ...cleanData } = node.data;
          return { ...node, data: cleanData };
        }),
        getEdges: () => edges,
      });
    }
  }, [onInit, addNode, nodes, edges]);

  return (
    <div className="flex h-[calc(100vh-200px)] w-full relative">
      <div className="flex-1 glass-card rounded-3xl overflow-hidden border border-zinc-800/50">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onNodeContextMenu={onNodeContextMenu}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          deleteKeyCode={['Backspace', 'Delete']}
          selectionKeyCode={['Shift']}
          multiSelectionKeyCode={['Control', 'Meta']}
          defaultEdgeOptions={{
            style: { strokeWidth: 2, stroke: '#3b82f6' },
            markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
          }}
          proOptions={{ hideAttribution: true }}
          fitView
          fitViewOptions={{ padding: 0.2, minZoom: 0.02, maxZoom: 1 }}
          minZoom={0.02}
          maxZoom={3}
        >
          <style>{`
            .react-flow__node.selected {
              box-shadow: 0 0 0 2px #3b82f6, 0 0 20px rgba(59, 130, 246, 0.5) !important;
            }
            .react-flow__edge-text {
              fill: #ffffff !important;
              font-size: 10px !important;
              font-weight: 800 !important;
              text-transform: uppercase !important;
              letter-spacing: 0.1em !important;
            }
            .react-flow__edge-textbg {
              fill: #09090b !important;
              fill-opacity: 0.8 !important;
              rx: 6 !important;
            }
            .react-flow__edge-path {
              stroke: #3f3f46 !important;
              stroke-width: 2 !important;
            }
            .react-flow__edge.selected .react-flow__edge-path {
              stroke: #3b82f6 !important;
              stroke-width: 3 !important;
              filter: drop-shadow(0 0 5px rgba(59, 130, 246, 0.5));
            }
          `}</style>
          <Background 
            variant={BackgroundVariant.Dots} 
            gap={20} 
            size={1} 
            color="#27272a" 
          />

          {showMiniMap && (
            <MiniMap
              position="bottom-right"
              nodeStrokeColor={(n) => {
                if (n.type === 'interactiveNode') return '#6366f1';
                if (n.type === 'musicNode') return '#8b5cf6';
                if (n.type === 'textNode') return '#3b82f6';
                if (n.type === 'aiNode') return '#10b981';
                if (n.type === 'pixNode') return '#ec4899';
                return '#52525b';
              }}
              nodeColor={() => '#18181b'}
              nodeBorderRadius={8}
              maskColor="rgba(9, 9, 11, 0.75)"
              className="!bg-[#09090b]/95 !border !border-zinc-800/90 !rounded-2xl !overflow-hidden !shadow-2xl !mb-16 !mr-4"
              style={{ width: 190, height: 130 }}
            />
          )}

          <CanvasControls showMiniMap={showMiniMap} setShowMiniMap={setShowMiniMap} />
        </ReactFlow>
      </div>

      <div className="absolute bottom-4 left-4 z-[50] bg-zinc-900/90 backdrop-blur-md border border-amber-500/30 p-3 rounded-2xl shadow-xl max-w-sm animate-in fade-in slide-in-from-bottom-4 pointer-events-none">
        <div className="flex gap-3 items-start">
           <div className="p-2 bg-amber-500/10 rounded-xl shrink-0 mt-0.5">
             <AlertTriangle className="w-4 h-4 text-amber-500" />
           </div>
           <div>
             <h4 className="text-[11px] font-black uppercase tracking-widest text-amber-400 mb-1">Dica Anti-Ban</h4>
             <p className="text-xs text-zinc-300 font-medium leading-relaxed">Nunca envie mais de 3 mensagens seguidas sem colocar um bloco de <span className="text-white font-bold bg-amber-500/20 px-1.5 py-0.5 rounded">Atraso (Delay)</span> entre elas!</p>
           </div>
        </div>
      </div>

      {menuVisible && contextNode && (
        <div 
          className="fixed bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 rounded-2xl shadow-2xl z-[1000] p-1.5 min-w-[180px] animate-in slide-in-from-top-1"
          style={{ top: menuPos.y, left: menuPos.x }}
        >
          <button 
            onClick={() => duplicateNode(contextNode)}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/5 rounded-xl transition-all group"
          >
             <div className="p-1.5 bg-blue-500/10 rounded-lg group-hover:bg-blue-500/20">
                <Copy className="w-4 h-4 text-blue-400" />
             </div>
             <span className="font-bold">Duplicar Bloco</span>
          </button>
          <div className="h-[1px] bg-zinc-800 my-1 mx-2" />
          <button 
            onClick={() => deleteNode(contextNode.id)}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/5 rounded-xl transition-all group"
          >
             <div className="p-1.5 bg-red-500/10 rounded-lg group-hover:bg-red-500/20">
                <Trash2 className="w-4 h-4" />
             </div>
             <span className="font-bold">Excluir Bloco</span>
          </button>
        </div>
      )}

      <NodeEditorDrawer 
        node={selectedNode}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSave={onSaveNode}
      />
    </div>
  );
}

export function FlowBuilder(props: FlowBuilderProps) {
  return (
    <ReactFlowProvider>
      <FlowBuilderInner {...props} />
    </ReactFlowProvider>
  );
}
