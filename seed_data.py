import psycopg2
from datetime import datetime

conn = psycopg2.connect(
    host="localhost",
    port=5433,
    database="GestionMedica",
    user="postgres",
    password="Susann777"
)
conn.autocommit = True
cur = conn.cursor()

def insert_dummy_data():
    try:
        # 1. Base Tables
        print("Inserting base tables...")
        for name in ['Director', 'Medico', 'Enfermera', 'Secretaria', 'Farmaceutico']:
            cur.execute("INSERT INTO \"Roles\" (\"Nombre\", \"Descripcion\") VALUES (%s, %s) ON CONFLICT DO NOTHING", (name, f"Rol de {name}"))
            
        for name in ['Medicina General', 'Pediatría', 'Cardiología']:
            cur.execute("INSERT INTO \"Especialidades\" (\"Nombre\", \"Descripcion\") VALUES (%s, %s) ON CONFLICT DO NOTHING", (name, f"Especialidad {name}"))

        for name in ['Efectivo', 'Tarjeta', 'QR']:
            cur.execute("INSERT INTO \"MetodosPago\" (\"Nombre\", \"Descripcion\") VALUES (%s, %s) ON CONFLICT DO NOTHING", (name, f"Pago por {name}"))

        for code, name in [('J00', 'Gripe'), ('I10', 'Hipertensión'), ('E11', 'Diabetes')]:
            cur.execute("INSERT INTO \"Diagnosticos\" (\"Nombre\", \"Codigo\", \"Descripcion\") VALUES (%s, %s, %s) ON CONFLICT DO NOTHING", (name, code, f"Diagnóstico {name}"))

        for code, name in [('M001', 'Paracetamol'), ('M002', 'Ibuprofeno'), ('M003', 'Amoxicilina')]:
            cur.execute("INSERT INTO \"Medicamentos\" (\"Nombre\", \"Codigo\", \"PrecioUnitario\", \"StockMinimo\") VALUES (%s, %s, 10.0, 10) ON CONFLICT DO NOTHING", (name, code))

        # 2. Staff Personas
        print("Inserting staff...")
        staff_data = [
            ('Staff1', 'Uno', 'S001'),
            ('Staff2', 'Dos', 'S002'),
            ('Staff3', 'Tres', 'S003')
        ]
        for n, a, c in staff_data:
            cur.execute("INSERT INTO \"Personas\" (\"Nombre\", \"Apellido\", \"Ci\", \"FechaNac\", \"Direccion\", \"Telefono\", \"LugarNacimiento\") VALUES (%s, %s, %s, '1980-01-01', 'Direccion', '123', 'La Paz') ON CONFLICT DO NOTHING", (n, a, c))
        
        # 3. Staff Tables
        cur.execute("SELECT \"Id\" FROM \"Personas\" WHERE \"Ci\" IN ('S001', 'S002', 'S003')")
        p_ids = [r[0] for r in cur.fetchall()]
        
        for i, pid in enumerate(p_ids):
            cur.execute("INSERT INTO \"PersonalMedicos\" (\"PersonaId\", \"MatriculaProfesional\", \"FechaIngreso\") VALUES (%s, %s, NOW()) ON CONFLICT DO NOTHING", (pid, f"MAT-00{i+1}"))
            cur.execute("INSERT INTO \"Usuarios\" (\"PersonaId\", \"Username\", \"Password\", \"Email\", \"Activo\") VALUES (%s, %s, 'pass', %s, true) ON CONFLICT DO NOTHING", (pid, f"user{i+1}", f"user{i+1}@mail.com"))

        # 4. Links
        cur.execute("SELECT \"Id\" FROM \"PersonalMedicos\" LIMIT 3")
        pm_ids = [r[0] for r in cur.fetchall()]
        cur.execute("SELECT \"Id\" FROM \"Especialidades\" LIMIT 3")
        e_ids = [r[0] for r in cur.fetchall()]
        for pm, e in zip(pm_ids, e_ids):
             cur.execute("INSERT INTO \"MedicoEspecialidades\" (\"EspecialidadId\", \"PersonalMedicoId\") VALUES (%s, %s) ON CONFLICT DO NOTHING", (e, pm))

        # 5. Pacientes (assuming 10 exist, but let's be sure)
        cur.execute("SELECT COUNT(*) FROM \"Pacientes\"")
        if cur.fetchone()[0] < 3:
            print("Not enough patients, adding some...")
            for i in range(3):
                cur.execute("INSERT INTO \"Personas\" (\"Nombre\", \"Apellido\", \"Ci\", \"FechaNac\", \"Direccion\", \"Telefono\", \"LugarNacimiento\") VALUES (%s, %s, %s, '1990-01-01', 'Calle', '000', 'LP') ON CONFLICT DO NOTHING", (f"Pac{i}", "P", f"PC0{i}"))
                cur.execute("SELECT \"Id\" FROM \"Personas\" WHERE \"Ci\" = %s", (f"PC0{i}",))
                cur.execute("INSERT INTO \"Pacientes\" (\"PersonaId\", \"TipoSangre\") VALUES (%s, 'O+') ON CONFLICT DO NOTHING", (cur.fetchone()[0],))

        cur.execute("SELECT \"Id\" FROM \"Pacientes\" LIMIT 3")
        pa_ids = [r[0] for r in cur.fetchall()]

        # 6. Medical Workflow
        print("Inserting consultations and flow...")
        for i, pa in enumerate(pa_ids):
            cur.execute("INSERT INTO \"Consultas\" (\"PacienteId\", \"PersonalMedicoId\", \"FechaConsulta\", \"Motivo\", \"Precio\", \"Estado\") VALUES (%s, %s, NOW(), 'Test Motivo', 50.0, 'Pendiente') RETURNING \"Id\"", (pa, pm_ids[i % len(pm_ids)]))
            c_id = cur.fetchone()[0]
            
            cur.execute("INSERT INTO \"Triajes\" (\"ConsultaId\", \"Peso\", \"Talla\", \"IMC\", \"Temperatura\", \"PresionArterial\", \"SaturacionOxigeno\", \"FrecuenciaCardiaca\") VALUES (%s, 70, 1.7, 24, 36, '120/80', 98, 70)", (c_id,))
            cur.execute("INSERT INTO \"AtencionesMedicas\" (\"ConsultaId\", \"Subjetivo\", \"Objetivo\", \"Analisis\", \"PlanTratamiento\", \"FechaAtencion\") VALUES (%s, 'S', 'O', 'A', 'P', NOW()) RETURNING \"Id\"", (c_id,))
            am_id = cur.fetchone()[0]
            
            cur.execute("SELECT \"Id\" FROM \"Diagnosticos\" LIMIT 1")
            d_id = cur.fetchone()[0]
            cur.execute("INSERT INTO \"DiagnosticoAtenciones\" (\"AtencionMedicaId\", \"DiagnosticoId\") VALUES (%s, %s)", (am_id, d_id))
            
            cur.execute("INSERT INTO \"Recetas\" (\"AtencionMedicaId\", \"FechaEmision\", \"IndicacionesGenerales\") VALUES (%s, NOW(), 'Gral') RETURNING \"Id\"", (am_id,))
            r_id = cur.fetchone()[0]
            
            cur.execute("SELECT \"Id\" FROM \"Medicamentos\" LIMIT 1")
            m_id = cur.fetchone()[0]
            cur.execute("INSERT INTO \"DetallesReceta\" (\"RecetaId\", \"MedicamentoId\", \"Dosis\", \"Frecuencia\", \"Duracion\") VALUES (%s, %s, '1', '1', '1')", (r_id, m_id))
            
            cur.execute("SELECT \"Id\" FROM \"MetodosPago\" LIMIT 1")
            mp_id = cur.fetchone()[0]
            cur.execute("INSERT INTO \"Facturas\" (\"ConsultaId\", \"MetodoPagoId\", \"NroFactura\", \"FechaEmision\", \"MontoTotal\", \"Estado\") VALUES (%s, %s, %s, NOW(), 50.0, 'Pagada')", (c_id, mp_id, f"F-TEST-{c_id}"))

        # 7. Inventory and Pharmacy
        print("Inserting inventory and pharmacy...")
        cur.execute("SELECT \"Id\" FROM \"Medicamentos\" LIMIT 3")
        med_ids = [r[0] for r in cur.fetchall()]
        for mid in med_ids:
            cur.execute("INSERT INTO \"Lotes\" (\"MedicamentoId\", \"CodigoLote\", \"FechaVencimiento\", \"CantidadInicial\", \"CantidadActual\", \"PrecioCompra\") VALUES (%s, 'L', '2030-01-01', 100, 100, 5.0)", (mid,))
            cur.execute("INSERT INTO \"MovimientosInventario\" (\"MedicamentoId\", \"TipoMovimiento\", \"Cantidad\", \"FechaMovimiento\", \"Motivo\") VALUES (%s, 'Entrada', 100, NOW(), 'Seed')", (mid,))

        cur.execute("SELECT \"Id\" FROM \"Usuarios\" LIMIT 1")
        u_id = cur.fetchone()[0]
        cur.execute("SELECT \"Id\" FROM \"MetodosPago\" LIMIT 1")
        mp_id = cur.fetchone()[0]
        for i in range(3):
            cur.execute("INSERT INTO \"VentasFarmacia\" (\"UsuarioId\", \"MetodoPagoId\", \"FechaVenta\", \"TotalPagado\") VALUES (%s, %s, NOW(), 30.0) RETURNING \"Id\"", (u_id, mp_id))
            v_id = cur.fetchone()[0]
            cur.execute("INSERT INTO \"DetallesVentaFarmacia\" (\"VentaId\", \"MedicamentoId\", \"Cantidad\", \"PrecioUnitario\") VALUES (%s, %s, 1, 30.0)", (v_id, med_ids[0]))

        print("Done!")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        cur.close()
        conn.close()

if __name__ == "__main__":
    insert_dummy_data()
