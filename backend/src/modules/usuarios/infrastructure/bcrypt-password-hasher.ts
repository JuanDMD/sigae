import { Injectable } from '@nestjs/common';
import { compare, hash } from 'bcryptjs';
import { PasswordHasher } from '../domain/password-hasher.port';

/** Adaptador: implementa el puerto PasswordHasher con bcrypt. */
@Injectable()
export class BcryptPasswordHasher implements PasswordHasher {
  private readonly rondas = 10;

  cifrar(textoPlano: string): Promise<string> {
    return hash(textoPlano, this.rondas);
  }

  comparar(textoPlano: string, hashGuardado: string): Promise<boolean> {
    return compare(textoPlano, hashGuardado);
  }
}
