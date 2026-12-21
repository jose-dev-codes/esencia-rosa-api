export type Horario = {
  id_especialista: number;
  dia_semana: number;
  hora_inicio: string;
  hora_fin: string
};

export type RegistroHorarioParcial = {
  id_especialista?: number;
  dia_semana?: number;
  hora_inicio?: string;
  hora_fin?: string;
  error_hora_inicio?: string;
  error_hora_fin?: string;
  error?: string
  estado?: string
};

export type InfoLocal = {
  id_info: number;
  direccion: string;
  telefono: string;
  hora_apertura_semana: string;
  hora_cierre_semana: string;
  hora_apertura_finde: string;
  hora_cierre_finde: string
};

export type ErroresHorario = {
  idEspecialista?: string;
  diaSemana?: string;
  horaInicio?: string;
  horaFin?: string
};

export type ErroresInfoLocal = {
  idInfo?: string;
  direccionLocal?: string;
  telefonoLocal?: string;
  horaAperturaSemana?: string;
  horaCierreSemana?: string;
  horaAperturaFinde?: string;
  horaCierreFinde?: string
};

export type DiaSeleccionado = {
  dia_semana: number,
  nombre: string
};
