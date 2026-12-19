import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { QrFirmado, TokenQr } from '../domain/token-qr.port';

interface CargaQr {
  cid: string;
  typ: 'qr';
}

/** Adaptador: el QR es un JWT firmado con un secreto distinto al de sesión y vigencia corta. */
@Injectable()
export class JwtTokenQr implements TokenQr {
  private readonly secreto: string;
  private readonly vigenciaSegundos: number;

  constructor(
    private readonly jwt: JwtService,
    config: ConfigService,
  ) {
    this.secreto = config.getOrThrow<string>('QR_SECRET');
    this.vigenciaSegundos = Number(config.get('QR_VIGENCIA_SEGUNDOS') ?? 30);
  }

  async firmar(credencialId: string): Promise<QrFirmado> {
    const carga: CargaQr = { cid: credencialId, typ: 'qr' };
    const token = await this.jwt.signAsync(carga, {
      secret: this.secreto,
      expiresIn: this.vigenciaSegundos,
    });
    return {
      token,
      expiraEn: new Date(Date.now() + this.vigenciaSegundos * 1000),
      vigenciaSegundos: this.vigenciaSegundos,
    };
  }

  async verificar(token: string): Promise<string | null> {
    try {
      const carga = await this.jwt.verifyAsync<CargaQr>(token, { secret: this.secreto });
      return carga.typ === 'qr' ? carga.cid : null;
    } catch {
      return null;
    }
  }
}
