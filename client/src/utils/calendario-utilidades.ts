export const obtenerDiasEnMes = (anio: number, mesNumero: number) => {
  return new Date(anio, mesNumero + 1, 0).getDate();
};

export const obtenerPrimerDiaSemana = (anio: number, mesNumero: number) => {
  const diaSemana = new Date(anio, mesNumero, 1).getDay();
  return (diaSemana + 6) % 7;
};

export const construirFechaDia = (
  anio: number,
  mesNumero: number,
  dia: number
) => {
  return (
    `${anio}-` +
    `${String(mesNumero + 1).padStart(2, '0')}-` +
    `${String(dia).padStart(2, '0')}`
  );
};

export const esDiaDisponible = (dia: number, diasDisponibles: number[]) => {
  return diasDisponibles.includes(dia);
};

export const obtenerDiasSemana = () => {
  const diasSemana = [
    { dia_semana: 1, nombre: "Lunes" },
    { dia_semana: 2, nombre: "Martes" },
    { dia_semana: 3, nombre: "Miércoles" },
    { dia_semana: 4, nombre: "Jueves" },
    { dia_semana: 5, nombre: "Viernes" }
  ];

  const diasFinde = [
    { dia_semana: 6, nombre: "Sábado" },
    { dia_semana: 7, nombre: "Domingo" },
  ];

  return {
    diasSemana,
    diasFinde
  };
};

export const obtenerUnDia = (dia: number) => {
  const { diasSemana, diasFinde } = obtenerDiasSemana();
  const todosLosDias = [...diasSemana, ...diasFinde];

  return todosLosDias.find((d) => (d.dia_semana === dia))
};
