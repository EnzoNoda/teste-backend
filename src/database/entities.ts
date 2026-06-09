import { Empresa } from '../empresa/empresa.entity';
import { RegistroFoto } from '../registro/registro-foto.entity';
import { Registro } from '../registro/registro.entity';
import { Usuario } from '../usuario/usuario.entity';

export const entities = [Empresa, Usuario, Registro, RegistroFoto];

export { Empresa, Registro, RegistroFoto, Usuario };
