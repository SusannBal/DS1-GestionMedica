import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { facturacionService } from '@/services/facturacion';
import { metodoPagoService } from '@/services/metodoPago';
import { agendaService } from '@/services/agenda';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { 
  CreditCardIcon, 
  TrashIcon, 
  PlusCircleIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  DocumentDuplicateIcon
} from '@heroicons/react/24/outline';

const schema = z.object({
  razonSocial: z.string().min(2, 'Razón Social requerida').max(100),
  nitCi: z.string().min(5, 'NIT/CI inválido').max(20),
  metodoPagoId: z.string().min(1, 'Seleccione un método de pago'),
  nroFactura: z.string().min(1, 'Nro. de Factura requerido').max(50),
  notas: z.string().optional(),
});

const FacturacionNueva = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { rol, ROLES, user } = useAuth();
  
  const [items, setItems] = useState([
    { id: 1, descripcion: 'Consulta Médica Especializada', precio: 150, cantidad: 1 },
  ]);
  const [descuento, setDescuento] = useState(0);
  const [metodosPago, setMetodosPago] = useState([]);
  const [consultaId] = useState(Number(searchParams.get('consultaId')) || 0);

  const { register, handleSubmit, formState: { errors, isSubmitting }, watch, setValue } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      razonSocial: 'S/N',
      nitCi: '0',
      nroFactura: `FAC-${Math.floor(100000 + Math.random() * 900000)}`,
    }
  });

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [metodosData, consultaData] = await Promise.all([
          metodoPagoService.getAll(),
          consultaId ? agendaService.getById(consultaId) : Promise.resolve(null)
        ]);
        
        setMetodosPago(metodosData);
        
        if (consultaData) {
          const nombrePaciente = `${consultaData.paciente?.persona?.nombre} ${consultaData.paciente?.persona?.apellido}`;
          const ciPaciente = consultaData.paciente?.persona?.ci || '0';
          
          setItems([{
            id: 1, 
            descripcion: `Atención Médica Digital - ${nombrePaciente}`,
            precio: consultaData.precio || 150,
            cantidad: 1
          }]);

          // PRE-FILL FORM
          setValue('razonSocial', nombrePaciente.toUpperCase());
          setValue('nitCi', ciPaciente);
        }
      } catch (err) {
        showToast('error', 'Error al cargar datos iniciales');
      }
    };
    fetchInitialData();
  }, [consultaId, setValue]);

  const subtotal = items.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
  const total = subtotal - descuento;

  const addItem = () => {
    setItems([...items, { id: Date.now(), descripcion: '', precio: 0, cantidad: 1 }]);
  };

  const removeItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  const updateItem = (id, field, value) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const onSubmit = async (data) => {
    try {
      // El backend requiere un consultaId válido (> 0)
      if (!consultaId || consultaId <= 0) {
        showToast('error', 'Error: Debes acceder desde una cita ya atendida en la Agenda para poder facturar.');
        return;
      }
      // auth.js guarda el id del usuario como `id`, no `usuarioId`  
      if (!user?.id) {
        showToast('error', 'Error: No se pudo identificar al usuario cajero. Vuelve a iniciar sesión.');
        return;
      }

      const payload = {
        consultaId: consultaId,
        usuarioId: user.id,
        metodoPagoId: Number(data.metodoPagoId),
        razonSocial: data.razonSocial,
        nitCi: data.nitCi,
        montoSubtotal: subtotal,
        montoDescuento: descuento,
        montoTotal: total,
        fechaEmision: new Date().toISOString(),
        nroFactura: data.nroFactura,
        estado: 'Pagada'
      };

      await facturacionService.create(payload);
      showToast('success', 'Pago procesado y factura registrada correctamente.');
      navigate('/dashboard');
    } catch (err) {
      showToast('error', 'Error al procesar el pago: ' + (err.response?.data || err.message));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-neutral-800 flex items-center gap-4">
            <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
                <CreditCardIcon className="w-8 h-8" />
            </div>
            Gestión de Cobro y Facturación
          </h1>
          <p className="text-neutral-500 font-medium mt-1 uppercase text-[10px] tracking-widest">Módulo Administrativo Buen Samaritano</p>
        </div>
        <div className="flex flex-col items-end">
           <div className="px-4 py-2 bg-neutral-100 rounded-xl text-xs font-black text-neutral-500 border border-neutral-200">
              ID CONSULTA: #{consultaId || 'N/A'}
           </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          {/* Cliente Info */}
          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100">
             <h2 className="text-lg font-black text-neutral-800 mb-8 flex items-center gap-3">
              <DocumentDuplicateIcon className="w-6 h-6 text-primary-600" />
              Datos del Contribuyente
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <Input label="Razón Social / Nombre" {...register('razonSocial')} error={errors.razonSocial?.message} />
               <Input label="NIT / CI" {...register('nitCi')} error={errors.nitCi?.message} />
               <div className="md:col-span-2">
                  <Input label="Nº Factura / Recibo Externo" {...register('nroFactura')} error={errors.nroFactura?.message} />
               </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-lg font-black text-neutral-800">Detalle de Conceptos</h2>
              <Button type="button" variant="ghost" size="sm" icon={PlusCircleIcon} onClick={addItem}>
                Agregar Item
              </Button>
            </div>
            
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="grid grid-cols-12 gap-4 items-center group bg-neutral-50 p-4 rounded-2xl border border-neutral-100 hover:bg-white hover:border-primary-200 transition-all">
                  <div className="col-span-6">
                    <Input 
                      placeholder="Descripción del servicio" 
                      value={item.descripcion} 
                      onChange={(e) => updateItem(item.id, 'descripcion', e.target.value)} 
                    />
                  </div>
                  <div className="col-span-2">
                    <Input 
                      type="number" 
                      placeholder="Precio" 
                      value={item.precio} 
                      onChange={(e) => updateItem(item.id, 'precio', parseFloat(e.target.value) || 0)} 
                    />
                  </div>
                  <div className="col-span-2">
                    <Input 
                      type="number" 
                      placeholder="Cant." 
                      value={item.cantidad} 
                      onChange={(e) => updateItem(item.id, 'cantidad', parseInt(e.target.value) || 0)} 
                    />
                  </div>
                  <div className="col-span-2 text-right font-black text-neutral-800 pr-2">
                    {item.precio * item.cantidad}
                    <button 
                      type="button" 
                      onClick={() => removeItem(item.id)} 
                      className="ml-3 text-neutral-300 hover:text-rose-600 transition-colors"
                    >
                      <TrashIcon className="w-5 h-5 inline" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100">
             <h2 className="text-lg font-black text-neutral-800 mb-8">Modalidad de Pago</h2>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {metodosPago.map(metodo => (
                   <label key={metodo.id} className="cursor-pointer">
                      <input 
                        type="radio" 
                        className="peer hidden" 
                        value={metodo.id} 
                        {...register('metodoPagoId')} 
                      />
                      <div className="w-full h-16 flex flex-col items-center justify-center border-2 border-neutral-100 rounded-2xl text-xs font-black text-neutral-400 peer-checked:border-emerald-500 peer-checked:bg-emerald-50 peer-checked:text-emerald-700 hover:bg-neutral-50 transition-all uppercase tracking-widest">
                         {metodo.nombre}
                      </div>
                   </label>
                ))}
             </div>
             {errors.metodoPagoId && <p className="mt-4 text-xs font-bold text-rose-600">{errors.metodoPagoId.message}</p>}
          </div>
        </div>

        {/* Totals Summary */}
        <div className="space-y-8">
          <div className="bg-primary-900 p-10 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden">
            <h3 className="text-xl font-black mb-10 border-b border-white/10 pb-6 tracking-tight uppercase">Liquidación</h3>
            <div className="space-y-6">
              <div className="flex justify-between text-sm font-bold text-primary-200 uppercase tracking-widest">
                <span>Subtotal</span>
                <span>Bs. {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-rose-400">
                <span className="uppercase tracking-widest">Descuento</span>
                <div className="flex items-center gap-2">
                  {rol === ROLES.DIRECTOR ? (
                     <input 
                        type="number" 
                        value={descuento} 
                        onChange={(e) => setDescuento(parseFloat(e.target.value) || 0)} 
                        className="w-20 text-right bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white font-black text-xs outline-none focus:ring-4 focus:ring-white/10"
                     />
                  ) : (
                    <span className="bg-white/5 px-4 py-2 rounded-xl text-white/40">Bs. 0.00</span>
                  )}
                </div>
              </div>
              {rol !== ROLES.DIRECTOR && (
                <p className="text-[10px] text-white/30 italic font-medium">Los descuentos requieren acceso de Director.</p>
              )}
              <div className="flex flex-col pt-8 border-t border-white/10 mt-6">
                <span className="text-[10px] font-black text-primary-400 uppercase tracking-[0.2em] mb-2 text-center">Importe Neto a Recibir</span>
                <span className="text-5xl font-black text-white text-center tracking-tighter">
                   <small className="text-lg mr-2 opacity-50">Bs.</small>
                   {total.toFixed(2)}
                </span>
              </div>
            </div>

            <Button 
                variant="primary" 
                className="w-full !bg-emerald-500 hover:!bg-emerald-400 !text-white border-none py-6 text-xl font-black mt-12 rounded-[2rem] shadow-lg shadow-emerald-900/20 active:scale-95 transition-all" 
                icon={CheckCircleIcon} 
                type="submit" 
                loading={isSubmitting}
            >
              Confirmar Pago
            </Button>
          </div>

          <div className="bg-amber-50 p-8 rounded-[2rem] border border-amber-200 flex gap-4 shadow-sm">
            <InformationCircleIcon className="w-6 h-6 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-900 leading-relaxed font-medium italic">
              Este recibo de caja es para control interno. La factura fiscal pro-forma debe ser emitida simultáneamente siguiendo la normativa vigente de oficinas tributarias.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};

export default FacturacionNueva;
