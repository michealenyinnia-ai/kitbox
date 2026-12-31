import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { getToolById, type ToolId } from '../data/tools';
import { useToast } from './ToastContext';

export interface ToolHandoffPayload {
  type: 'image' | 'text' | 'color' | 'signature' | 'files';
  data: string;
  files?: File[];
  name?: string;
  target: ToolId;
}

interface ToolHandoffContextValue {
  sendToTool: (payload: ToolHandoffPayload) => void;
  consumeHandoff: (target: ToolId, type: ToolHandoffPayload['type']) => ToolHandoffPayload | null;
}

const ToolHandoffContext = createContext<ToolHandoffContextValue>({
  sendToTool: () => {},
  consumeHandoff: () => null,
});

interface ToolHandoffProviderProps {
  children: ReactNode;
  onNavigateTool: (id: ToolId) => void;
}

export function ToolHandoffProvider({ children, onNavigateTool }: ToolHandoffProviderProps) {
  const [pending, setPending] = useState<ToolHandoffPayload | null>(null);
  const { showToast } = useToast();

  const sendToTool = useCallback(
    (payload: ToolHandoffPayload) => {
      setPending(payload);
      onNavigateTool(payload.target);
      const targetName = getToolById(payload.target).shortName;
      showToast(`Sent to ${targetName}`, 'workflow');
    },
    [onNavigateTool, showToast]
  );

  const consumeHandoff = useCallback(
    (target: ToolId, type: ToolHandoffPayload['type']): ToolHandoffPayload | null => {
      if (!pending || pending.target !== target || pending.type !== type) {
        return null;
      }
      setPending(null);
      return pending;
    },
    [pending]
  );

  return (
    <ToolHandoffContext.Provider value={{ sendToTool, consumeHandoff }}>
      {children}
    </ToolHandoffContext.Provider>
  );
}

export function useToolHandoff(): ToolHandoffContextValue {
  return useContext(ToolHandoffContext);
}
