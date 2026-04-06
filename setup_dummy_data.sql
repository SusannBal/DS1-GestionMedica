-- SQL script to insert at least 3 records per table
-- No variables, just simple inserts in order

-- 1. Personas
INSERT INTO "Personas" ("Nombre", "Apellido", "Ci", "FechaNac", "Direccion", "Telefono", "LugarNacimiento") 
VALUES 
('Staff1', 'A1', 'S001', '1980-01-01', 'D1', 'T1', 'L1'),
('Staff2', 'A2', 'S002', '1980-01-01', 'D2', 'T2', 'L2'),
('Staff3', 'A3', 'S003', '1980-01-01', 'D3', 'T3', 'L3'),
('Pac1', 'A4', 'P001', '1990-01-01', 'D4', 'T4', 'L4'),
('Pac2', 'A5', 'P002', '1990-01-01', 'D5', 'T5', 'L5'),
('Pac3', 'A6', 'P003', '1990-01-01', 'D6', 'T6', 'L6')
ON CONFLICT ("Ci") DO NOTHING;

-- 2. Roles
INSERT INTO "Roles" ("Nombre", "Descripcion") VALUES 
('Director', 'D'), ('Medico', 'M'), ('Enfermera', 'E')
ON CONFLICT DO NOTHING;

-- 3. Especialidades
INSERT INTO "Especialidades" ("Nombre", "Descripcion") VALUES 
('Gral', 'G'), ('Pediatria', 'P'), ('Cardio', 'C')
ON CONFLICT DO NOTHING;

-- 4. MetodosPago
INSERT INTO "MetodosPago" ("Nombre", "Descripcion") VALUES 
('Ef', 'E'), ('Tar', 'T'), ('QR', 'Q')
ON CONFLICT DO NOTHING;

-- 5. Diagnosticos
INSERT INTO "Diagnosticos" ("Nombre", "Codigo", "Descripcion") VALUES 
('Gripe', 'J00', 'G'), ('Faringe', 'J02', 'F'), ('Hta', 'I10', 'H')
ON CONFLICT DO NOTHING;

-- 6. Medicamentos
INSERT INTO "Medicamentos" ("Nombre", "Codigo", "PrecioUnitario", "StockMinimo") VALUES 
('P1', 'M1', 1.0, 1), ('P2', 'M2', 2.0, 2), ('P3', 'M3', 3.0, 3)
ON CONFLICT DO NOTHING;

-- 7. PersonalMedicos
INSERT INTO "PersonalMedicos" ("PersonaId", "MatriculaProfesional", "FechaIngreso")
SELECT "Id", 'MAT' || "Id", NOW() FROM "Personas" WHERE "Ci" LIKE 'S00%' LIMIT 3;

-- 8. Usuarios
INSERT INTO "Usuarios" ("PersonaId", "Username", "Password", "Email", "Activo")
SELECT "Id", 'user' || "Id", 'pass', 'u' || "Id" || '@mail.com', true FROM "Personas" WHERE "Ci" LIKE 'S00%' LIMIT 3;

-- 9. Pacientes
INSERT INTO "Pacientes" ("PersonaId", "TipoSangre")
SELECT "Id", 'O+' FROM "Personas" WHERE "Ci" LIKE 'P00%' LIMIT 3;

-- 10. Consultas
INSERT INTO "Consultas" ("PacienteId", "PersonalMedicoId", "FechaConsulta", "Motivo", "Precio", "Estado")
SELECT p."Id", pm."Id", NOW(), 'Motivo', 50.0, 'Pendiente'
FROM "Pacientes" p CROSS JOIN "PersonalMedicos" pm LIMIT 3;

-- 11. Triajes
INSERT INTO "Triajes" ("ConsultaId", "Peso", "Talla", "IMC", "Temperatura", "PresionArterial", "SaturacionOxigeno", "FrecuenciaCardiaca")
SELECT "Id", 70, 1.7, 24, 36, '120/80', 98, 70 FROM "Consultas" LIMIT 3;

-- 12. AtencionesMedicas
INSERT INTO "AtencionesMedicas" ("ConsultaId", "Subjetivo", "Objetivo", "Analisis", "PlanTratamiento", "FechaAtencion")
SELECT "Id", 'S', 'O', 'A', 'P', NOW() FROM "Consultas" LIMIT 3;

-- 13. DiagnosticoAtenciones
INSERT INTO "DiagnosticoAtenciones" ("AtencionMedicaId", "DiagnosticoId")
SELECT am."Id", d."Id" FROM "AtencionesMedicas" am CROSS JOIN "Diagnosticos" d LIMIT 3;

-- 14. Recetas
INSERT INTO "Recetas" ("AtencionMedicaId", "FechaEmision", "IndicacionesGenerales")
SELECT "Id", NOW(), 'I' FROM "AtencionesMedicas" LIMIT 3;

-- 15. DetallesReceta
INSERT INTO "DetallesReceta" ("RecetaId", "MedicamentoId", "Dosis", "Frecuencia", "Duracion")
SELECT r."Id", m."Id", '1', '1', '1' FROM "Recetas" r CROSS JOIN "Medicamentos" m LIMIT 3;

-- 16. Facturas
INSERT INTO "Facturas" ("ConsultaId", "MetodoPagoId", "NroFactura", "FechaEmision", "MontoTotal", "Estado")
SELECT c."Id", mp."Id", 'F-' || c."Id", NOW(), 50.0, 'Pagada' FROM "Consultas" c CROSS JOIN "MetodosPago" mp LIMIT 3;

-- 17. VentasFarmacia
INSERT INTO "VentasFarmacia" ("UsuarioId", "MetodoPagoId", "FechaVenta", "TotalPagado")
SELECT u."Id", mp."Id", NOW(), 10.0 FROM "Usuarios" u CROSS JOIN "MetodosPago" mp LIMIT 3;

-- 18. DetallesVentaFarmacia
INSERT INTO "DetallesVentaFarmacia" ("VentaId", "MedicamentoId", "Cantidad", "PrecioUnitario")
SELECT v."Id", m."Id", 1, 10.0 FROM "VentasFarmacia" v CROSS JOIN "Medicamentos" m LIMIT 3;

-- 19. Lotes
INSERT INTO "Lotes" ("MedicamentoId", "CodigoLote", "FechaVencimiento", "CantidadInicial", "CantidadActual", "PrecioCompra")
SELECT "Id", 'L001', '2030-01-01', 100, 100, 5.0 FROM "Medicamentos" LIMIT 3;

-- 20. MovimientosInventario
INSERT INTO "MovimientosInventario" ("MedicamentoId", "TipoMovimiento", "Cantidad", "FechaMovimiento", "Motivo")
SELECT "Id", 'E', 100, NOW(), 'S' FROM "Medicamentos" LIMIT 3;

-- 21. MedicoEspecialidades
INSERT INTO "MedicoEspecialidades" ("EspecialidadId", "PersonalMedicoId")
SELECT e."Id", pm."Id" FROM "Especialidades" e CROSS JOIN "PersonalMedicos" pm LIMIT 3 ON CONFLICT DO NOTHING;

-- 22. UsuarioRoles
INSERT INTO "UsuarioRoles" ("UsuarioId", "RolId")
SELECT u."Id", r."Id" FROM "Usuarios" u CROSS JOIN "Roles" r LIMIT 3 ON CONFLICT DO NOTHING;
