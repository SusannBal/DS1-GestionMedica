import React, { useState, useEffect } from 'react';
import {
  CreditCardIcon,
  CheckCircleIcon,
  ClockIcon,
  CurrencyDollarIcon,
  ArrowRightIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { agendaService } from '@/services/agenda';
import { facturacionService } from '@/services/facturacion';
import { useToast } from '@/contexts/ToastContext';
import { Link } from 'react-router-dom';

const CajaDashboard = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    pendientesCobro: [],
    totalCobradoHoy: 0,
    totalFacturasHoy: 0,
  });

  useEffect(() => {
    const fetchCajaData = async () => {
      try {
        const hoy = new Date().toISOString().split('T')[0];
        const [consultasAtendidas, facturasHoy] = await Promise.all([
          agendaService.getAll({ fecha: hoy, estado: 'Atendido' }),
          facturacionService.getAll({ fecha: hoy }),
        ]);

        // Filter out consultations already invoiced
        const facturadasIds = new Set(facturasHoy.map(f => f.consultaId));
        const pendientesCobro = consultasAtendidas.filter(c => !facturadasIds.has(c.id));

        setData({
          pendientesCobro,
          totalCobradoHoy: facturasHoy
            .filter(f => f.estado === 'Pagada')
            .reduce((acc, f) => acc + (f.montoTotal || 0), 0),
          totalFacturasHoy: facturasHoy.length,
        });
      } catch (err) {
        showToast('error', 'Error al cargar panel de caja');
      } finally {
        setLoading(false);
      }
    };
    fetchCajaData();
  }, [showToast]);

  const cards = [
    {
      label: 'Pendientes de Cobro',
      value: data.pendientesCobro.length,
      icon: ClockIcon,
      color: 'bg-amber-500',
      alert: data.pendientesCobro.length > 0,
    },
    {
      label: 'Total Cobrado Hoy',
      value: `Bs. ${data.totalCobradoHoy.toLocaleString()}`,
      icon: CurrencyDollarIcon,
      color: 'bg-emerald-500',
    },
    {
      label: 'Facturas Emitidas',
      value: data.totalFacturasHoy,
      icon: CreditCardIcon,
      color: 'bg-primary-600',
    },
  ];

  if (loading) return (
    <div className="animate-pulse space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-neutral-100 rounded-xl" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <div
            key={i}
            className="bg-white p-8 rounded-2xl shadow-card border border-neutral-100 flex items-center gap-6 hover:scale-[1.02] transition-all duration-300"
          >
            <div className={`${card.color} p-4 rounded-2xl text-white shadow-lg relative`}>
              <card.icon className="w-7 h-7" />
              {card.alert && (
                <span className="absolute -top-1.5 -right-1.5 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500" />
                </span>
              )}
            </div>
            <div>
              <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">{card.label}</p>
              <p className="text-3xl font-black text-neutral-800 mt-1">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Pending Collections Table */}
      <div className="bg-white rounded-3xl shadow-premium border border-neutral-100 overflow-hidden">
        <div className="p-8 border-b border-neutral-50 flex items-center justify-between">
          <h3 className="text-xl font-black text-neutral-800 flex items-center gap-3">
            <ExclamationTriangleIcon className="w-6 h-6 text-amber-500" />
            Consultas Pendientes de Cobro
          </h3>
          <span className="text-xs font-black text-neutral-400 uppercase tracking-widest">
            {new Date().toLocaleDateString('es-BO', { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
        </div>

        <div className="divide-y divide-neutral-50">
          {data.pendientesCobro.length === 0 ? (
            <div className="p-16 text-center">
              <CheckCircleIcon className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
              <p className="text-neutral-500 font-bold">¡Todo al día! No hay consultas pendientes de cobro.</p>
            </div>
          ) : (
            data.pendientesCobro.map(consulta => (
              <div
                key={consulta.id}
                className="flex items-center justify-between p-6 hover:bg-neutral-50/70 transition-colors group"
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center text-primary-800 font-black text-lg uppercase">
                    {(consulta.pacienteNombre || 'P').charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-neutral-800">{consulta.pacienteNombre || 'Paciente'}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {new Date(consulta.fechaHora || consulta.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {consulta.especialidadNombre ? ` • ${consulta.especialidadNombre}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 text-[10px] font-black uppercase bg-emerald-100 text-emerald-700 rounded-full">
                    ATENDIDO
                  </span>
                  <Link
                    to={`/facturacion/nueva?consultaId=${consulta.id}`}
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition-all group-hover:shadow-lg"
                  >
                    Cobrar <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CajaDashboard;
