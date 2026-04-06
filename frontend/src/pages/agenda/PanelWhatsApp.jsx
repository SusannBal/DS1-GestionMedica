import React, { useState, useEffect } from 'react';
import { agendaService } from '@/services/agenda';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import { 
  ChatBubbleLeftRightIcon, 
  XMarkIcon,
  BellIcon,
  TrashIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

const PanelWhatsApp = ({ onClose }) => {
  const { showToast } = useToast();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      // Step 6.4: GET /api/Notification/pendientes (Simulated)
      const data = await agendaService.getWhatsAppAlerts();
      setAlerts(data);
    } catch (err) {
      // Mock some data if endpoint doesn't exist yet for demo
      setAlerts([
        { id: 1, pacienteId: 1, nombre: 'Juan Pérez', motivo: 'No puedo asistir por trabajo', fecha: new Date(), atendida: false },
        { id: 2, pacienteId: 2, nombre: 'Maria Lora', motivo: 'Familiar enfermo', fecha: new Date(), atendida: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleSimulate = async () => {
    try {
      await agendaService.simulateWhatsAppCancellation(1, 'Simulación de inasistencia');
      showToast('success', 'Mensaje de WhatsApp simulado. Aparecerá en el panel.');
      fetchAlerts();
    } catch (err) {
      showToast('error', 'Error en la simulación');
    }
  };

  const handleReleaseTurn = async (alertId, consultaId) => {
    try {
      // Step 6.4: Manual TURN RELEASE (liberar turno)
      await agendaService.cancel(consultaId);
      showToast('success', 'Turno liberado manualmente. La cita ha sido marcada como Cancelada.');
      // Mark alert as attended
      setAlerts(prev => prev.filter(a => a.id !== alertId));
    } catch (err) {
      showToast('error', 'Error al liberar el turno');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-neutral-100 flex flex-col max-h-[80vh]">
        <div className="flex items-center justify-between p-6 bg-primary-800 text-white shrink-0">
          <div className="flex items-center gap-3">
            <ChatBubbleLeftRightIcon className="w-6 h-6" />
            <h2 className="text-lg font-bold">Alertas de WhatsApp</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 border-b border-neutral-100 bg-neutral-50/50 shrink-0">
          <Button 
            variant="warning" 
            className="w-full" 
            icon={ChatBubbleLeftRightIcon}
            onClick={handleSimulate}
          >
            Simular mensaje WhatsApp
          </Button>
          <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest mt-3 text-center">Notificaciones Pendientes</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin">
          {loading ? (
            <div className="text-center py-8 text-neutral-400">Cargando alertas...</div>
          ) : alerts.length > 0 ? alerts.map((alert) => (
            <div key={alert.id} className="p-4 rounded-xl border border-warning-100 bg-warning-50/30 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-warning-100 flex items-center justify-center text-warning-800 shrink-0">
                  <BellIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-neutral-800">{alert.nombre}</p>
                  <p className="text-xs text-neutral-600 mt-1 italic">"{alert.motivo}"</p>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 mt-2">
                 <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-neutral-400 hover:text-neutral-600"
                  icon={CheckIcon}
                  onClick={() => setAlerts(prev => prev.filter(a => a.id !== alert.id))}
                >
                  Enterado
                </Button>
                <Button 
                  variant="warning" 
                  size="sm" 
                  icon={TrashIcon}
                  onClick={() => handleReleaseTurn(alert.id, alert.consultaId || 1)}
                >
                  Liberar Turno
                </Button>
              </div>
            </div>
          )) : (
            <div className="py-12 text-center text-neutral-400">
               <ChatBubbleLeftRightIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
               <p className="text-sm font-medium">No hay alertas de cancelación pendientes</p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-neutral-100 shrink-0">
          <p className="text-[10px] text-neutral-400 text-center leading-relaxed">
            RFC-014: La liberación del turno es manual. <br/>
            Se debe verificar el historial de inasistencias antes de liberar.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PanelWhatsApp;
