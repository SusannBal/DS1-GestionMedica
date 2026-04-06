import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { loginSchema } from '@/utils/validators';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { HeartIcon } from '@heroicons/react/24/outline';

const LoginPage = () => {
  const { login } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await login(data.usuario, data.contrasena);
      toast.success('Sesión iniciada correctamente');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al iniciar sesión. Verifique sus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-md px-10 py-12">
      <div className="flex flex-col items-center mb-10 text-center">
        <div className="w-16 h-16 rounded-xl bg-primary-100 flex items-center justify-center mb-4 text-primary-800">
          <HeartIcon className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold text-neutral-800">Buen Samaritano</h1>
        <p className="text-neutral-500 text-sm mt-1">Gestión Médica Integral</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Input
          label="Usuario"
          placeholder="Ingrese su usuario"
          error={errors.usuario?.message}
          {...register('usuario')}
        />
        <Input
          label="Contraseña"
          type="password"
          placeholder="••••••••"
          error={errors.contrasena?.message}
          {...register('contrasena')}
        />

        <div className="pt-2">
          <Button 
            type="submit" 
            className="w-full py-3" 
            loading={loading}
          >
            Iniciar Sesión
          </Button>
        </div>
      </form>

      <div className="mt-10 border-t border-neutral-100 pt-6 text-center">
        <p className="text-xs text-neutral-400">
          © 2026 Buen Samaritano - Todos los derechos reservados
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
