import * as z from 'zod';

export const ciSchema = z
  .string()
  .min(5, 'CI debe tener al menos 5 caracteres')
  .max(15, 'CI demasiado largo')
  .regex(/^[0-9A-Za-z\-]+$/, 'CI inválido');

export const telefonoSchema = z
  .string()
  .min(7, 'Teléfono debe tener al menos 7 dígitos')
  .regex(/^\d+$/, 'Solo números permitidos');

export const fechaNacimientoSchema = z
  .string()
  .refine((val) => {
    const d = new Date(val);
    return !isNaN(d.getTime()) && d <= new Date();
  }, 'Fecha de nacimiento no puede ser futura');

export const soapSchema = z.object({
  subjetivo: z.string().min(1, 'Campo Subjetivo requerido'),
  objetivo:  z.string().min(1, 'Campo Objetivo requerido'),
  analisis:  z.string().min(1, 'Campo Análisis requerido'),
  plan:      z.string().min(1, 'Campo Plan requerido'),
});

export const pacienteSchema = z.object({
  nombre:            z.string().min(2, 'Nombre requerido'),
  ci:                ciSchema,
  fechaNacimiento:   fechaNacimientoSchema,
  sexo:              z.enum(['Masculino', 'Femenino', 'Otro']),
  estadoCivil:       z.enum(['Soltero','Casado','Divorciado','Viudo','Otro']),
  ocupacion:         z.string().min(1, 'Ocupación requerida'),
  procedencia:       z.string().min(1, 'Procedencia requerida'),
  direccion:         z.string().min(1, 'Dirección requerida'),
  telefono:          telefonoSchema,
  antFamiliares:     z.string().optional().default(''),
  antPersonales:     z.array(z.string()).optional().default([]),
  antPersonalesDesc: z.string().optional().default(''),
  habitos:           z.array(z.string()).optional().default([]),
  habitosDesc:       z.string().optional().default(''),
  historialPatologias: z.string().optional().default(''),
});

export const loginSchema = z.object({
  usuario:    z.string().min(1, 'Usuario requerido'),
  contrasena: z.string().min(1, 'Contraseña requerida'),
});

export const triajeSchema = z.object({
  peso:       z.coerce.number().positive('Peso inválido'),
  talla:      z.coerce.number().positive('Talla inválida'),
  presion:    z.string().min(3, 'Presión requerida'),
  pulso:      z.coerce.number().int().positive('Pulso inválido'),
  saturacion: z.coerce.number().min(1).max(100, 'Saturación 1-100'),
});
