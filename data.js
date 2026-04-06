const workoutData = [
  {
    day: 1,
    title: "Hombro y Torso",
    exercises: [
      {
        id: "d1-e1",
        name: "1A. Press Hombro Manc. (75º)",
        sets: "Aprox: 2 (15-20 reps) | Efec: 3 (15-12, 10-8, 8-6)",
        notes: "Tronco y cabeza apoyados. Trapecio relajado. Bajar codos > 90º. Subida vertical sin juntar mancuernas. BISERIE",
      },
      {
        id: "d1-e2",
        name: "1B. Elev. Laterales",
        sets: "Aprox: 2 (15-20 reps) | Efec: 3 (15 reps)",
        notes: "Codos dirigen el movimiento y más elevados que las muñecas. Trapecio relajado. Piensa que quieres alejar las manos de tu cuerpo. En la primera rep una iso 15” arriba + bajada peso 20% + reps al fallo.",
      },
      {
        id: "d1-e3",
        name: "2A. Press Militar Guiado en maquina o MP",
        sets: "Efec: 3 (15 reps)",
        notes: "En la primera rep una iso 15” abajo en el punto de maxima tension + bajada peso 20% + reps al fallo. Tensión constante. No bloquear codos arriba. Mantener core firme. BISERIE",
      },
      {
        id: "d1-e4",
        name: "2B. Elevaciones Frontales + Rotaciones",
        sets: "Efec: 3 (10-6 reps + rotación + fallo)",
        notes: "Con rotación de disco + reps elevaciones normales al fallo. Agarre neutro. Elevar a ojos, rotar disco derecha y izquierda, bajar. Al terminar rotaciones, seguir con reps normales.",
      },
      {
        id: "d1-e5",
        name: "3A. Press Arnold (Inv)",
        sets: "Efec: 3 (20-18, 15-12, 12-10)",
        notes: "Rotación interna al bajar, externa al subir. Codos bajan a altura de clavículas. BISERIE",
      },
      {
        id: "d1-e6",
        name: "3B. Abducción Post. Máq para deltoides posterior",
        sets: "Efec: 3 (20 reps, 30 reps, 40 reps - Carga fija)",
        notes: "Empuja con el lateral del puño. Mínima flexión de codo. No juntar escápulas.",
      },
      {
        id: "d1-e7",
        name: "4. Elevaciones Unilaterales en polea baja o mancuernas",
        sets: "Efec: 3 (10, 15, 20 reps reduciendo carga)",
        notes: "Inclinar tronco lateralmente hacia el lado activo. Trapecio relajado. 30\" Alt",
      }
    ]
  },
  {
    day: 2,
    title: "Cuádriceps y Femoral",
    exercises: [
      {
        id: "d2-e1",
        name: "1. Sentadilla Guiada (Jaca o MP)",
        sets: "Aprox: 2 (20-15 reps) | Efec: 3 (10 reps + 20\" + fallo)",
        notes: "Tronco baja recto, puntas adelante. No bloquear rodillas arriba. Sin arquear lumbar. REST-PAUSE.",
      },
      {
        id: "d2-e2",
        name: "2A. Extensiones Cuádriceps",
        sets: "Efec: 3 (15 reps)",
        notes: "En la primera rep una iso 15” arriba + bajada peso 20% + reps al fallo. Tronco apoyado, lo más inclinado hacia atrás. Máxima contracción arriba. Pies distancia media. BISERIE",
      },
      {
        id: "d2-e3",
        name: "2B. Prensa Inclinada",
        sets: "Efec: 3 (20-18, 15-12, 12-10)",
        notes: "Pies media altura. Rodillas al pecho sin levantar glúteo. No bloquear.",
      },
      {
        id: "d2-e4",
        name: "3A. Curl Femoral (Tumb/Sent)",
        sets: "Efec: 3 (15-20 reps + 10\" + fallo + 20” + fallo)",
        notes: "Glúteo pegado al banco. Fase excéntrica (bajada) siempre controlada. BISERIE",
      },
      {
        id: "d2-e5",
        name: "3B. Prensa Foco Femoral",
        sets: "Efec: 3 (15-12, 10-8, 8-6)",
        notes: "Pies abiertos con ligeramente puntas de los pies hacia fuera. En la parte superior de la placa. Empujar talones.",
      }
    ]
  },
  {
    day: 3,
    title: "Dorsal y Torso",
    exercises: [
      {
        id: "d3-e1",
        name: "1A. Pull-Over Polea Alta con barra plana",
        sets: "Aprox: 2 (25, 20 reps) | Efec: 3 (15 reps + 20\" RP + fallo)",
        notes: "Culo hacia fuera, mínima flexión codos. Retracción escapular máxima abajo. BISERIE",
      },
      {
        id: "d3-e2",
        name: "1B. Jalón Pecho agarre ancho Prono",
        sets: "Aprox: 2 (25, 20 reps) | Efec: 3 (15 reps + 20\" RP + fallo)",
        notes: "Agarre amplio. Brazos estirados al subir, inclinar poco atrás al bajar.",
      },
      {
        id: "d3-e3",
        name: "2A. Fondos (Máquina)",
        sets: "Efec: 4 (15, 12, 10, 20 descarga)",
        notes: "Codos pegados al cuerpo para enfocar tríceps. Controlar bajada. BISERIE",
      },
      {
        id: "d3-e4",
        name: "2B. Curl Bíceps Barra Z libre o polea baja",
        sets: "Efec: 4 (15, 12, 10, 20 descarga)",
        notes: "Polea baja, agarre supino. Codos clavados a los costados, sin balanceo.",
      }
    ]
  },
  {
    day: 4,
    title: "Glúteo y Aductor",
    exercises: [
      {
        id: "d4-e1",
        name: "1A. Abducción Cadera Máq",
        sets: "Aprox: 2 (20-15 reps) | Efec: 3 (15 reps)",
        notes: "En la primera rep una iso 15” en máxima contracción + bajada peso 20% + reps al fallo. Rodilla y talón dirigen apertura. Aguantar 2\" en máxima contracción. BISERIE",
      },
      {
        id: "d4-e2",
        name: "1B. Hip-Thrust en maquina o libre",
        sets: "Efec: 3 (10 reps pesadas + 20\" + fallo)",
        notes: "Con banda por encima de rodillas. Rodillas hacia fuera contra banda. Retroversión pélvica arriba (apretar).",
      },
      {
        id: "d4-e3",
        name: "2. Patada Posterior Glúteo (Máq, MP o polea)",
        sets: "Efec: 3 (12 reps + bajada 20% + fallo)",
        notes: "Efectúa todas las series con la misma pierna y luego pasa a la otra. Posición cuadrúpeda. Empuje desde talón. Apretar glúteo arriba.",
      },
      {
        id: "d4-e4",
        name: "3. Aduccion maquina",
        sets: "Efec: 3 (20 reps, 30 reps, 40 reps)",
        notes: "Tronco firme y relajado, el movimiento dirige la rodilla.",
      },
      {
        id: "d4-e5",
        name: "4. PM Sumo / Sentadilla Sumo libre",
        sets: "Efec: 3 (15-12, 10-8, 8-6)",
        notes: "Pies abiertos. PM con banda desde atrás para máxima tensión arriba.",
      }
    ]
  },
  {
    day: 5,
    title: "Femoral y Glúteo",
    exercises: [
      {
        id: "d5-e1",
        name: "1. Curl Femoral Unilateral",
        sets: "Aprox: 2 (12-15) | Efec: 3 (12-10 + 10\" + fallo + 20\" + fallo)",
        notes: "Aislar exclusivamente femoral sin inercias. Talón semiflexionado. Por pierna.",
      },
      {
        id: "d5-e2",
        name: "2A. Curl femoral en maquina (tumbada/sentada)",
        sets: "Efec: 3 (15 reps)",
        notes: "En la primera rep una iso 15” en máxima contracción + bajada peso 20% + reps al fallo. Aislar sin inercias.",
      },
      {
        id: "d5-e3",
        name: "3B. PM Rumano (Con Banda)",
        sets: "Efec: 3 (15-10 reps)",
        notes: "Flexión rodilla mayor. Retroversión máxima glúteo al subir.",
      },
      {
        id: "d5-e4",
        name: "4. Prensa inclinada o vertical",
        sets: "Efec: 3 (20, 30, 40 reps)",
        notes: "Enfoque en femoral. Pies abiertos ligeramente, puntas hacia fuera. En la parte superior de la placa. Empujar talones.",
      },
      {
        id: "d5-e5",
        name: "5. Prensa Unilat o Patada posterior gluteo en polea",
        sets: "Efec: 3 (12-10 reps + 20\" + fallo)",
        notes: "REST-PAUSE. Punta del pie hacia arriba, empuje con talón. Por pierna.",
      }
    ]
  }
];
