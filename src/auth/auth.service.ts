import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { response, Response } from 'express';
import ms from 'ms';
import { IUser } from 'src/users/users.interface';
import { UsersService } from 'src/users/users.service';
import { RolesService } from 'src/roles/roles.service';
@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private roleService: RolesService,
  ) {}

  async validateUser(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findOne(username);
    if (!user) {
      return null;
    }
    const isValidPassword = await this.usersService.checkPassword(
      pass,
      user.password,
    );
    if (isValidPassword) {
      const role = user.role as unknown as { _id: string; name: string };
      const temp = await this.roleService.findOne(role._id);
      const objUser = {
        ...user.toObject(),
        permissions: temp?.permissions || [],
      };
      return objUser;
    }
    return null;
  }

  async login(user: IUser, response: Response) {
    const { _id, name, email, role, permissions } = user;
    const payload = {
      sub: 'token login',
      iss: 'from server',
      _id,
      name,
      email,
      role,
    };
    const refresh_token = this.createRefreshToken(payload);
    await this.usersService.updateRefreshToken(_id, refresh_token);
    response.cookie('refresh_token', refresh_token, {
      httpOnly: true,
      maxAge: ms(this.configService.get<string>('JWT_REFRESH_EXPIRES_IN')),
    });
    return {
      access_token: this.jwtService.sign(payload),
      refresh_token,
      user: {
        _id,
        name,
        email,
        role,
        permissions,
      },
    };
  }

  createRefreshToken(payload) {
    const refresh_token = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_TOKEN'),
      expiresIn:
        ms(this.configService.get<string>('JWT_REFRESH_EXPIRES_IN')) / 1000,
    });
    return refresh_token;
  }

  processNewToken = async (refresh_token: string, response: Response) => {
    try {
      this.jwtService.verify(refresh_token, {
        secret: this.configService.get<string>('JWT_REFRESH_TOKEN'),
      });
      const user = await this.usersService.findByRefreshToken(refresh_token);
      if (!user) {
        throw new BadRequestException('Invalid refresh token');
      } else {
        const payload = {
          sub: 'token refresh',
          iss: 'from server',
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
        const refresh_token = this.createRefreshToken(payload);
        await this.usersService.updateRefreshToken(
          user._id.toString(),
          refresh_token,
        );
        const role = user.role as unknown as { _id: string; name: string };
        const temp = await this.roleService.findOne(role._id);

        response.cookie('refresh_token', refresh_token, {
          httpOnly: true,
          maxAge:
            ms(this.configService.get<string>('JWT_REFRESH_EXPIRES_IN')) * 1000,
        });
        return {
          access_token: this.jwtService.sign(payload),
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            permissions: temp?.permissions || [],
          },
        };
      }
    } catch (error) {
      throw new BadRequestException('Invalid refresh token');
    }
  };
  processLogout = async (user: IUser, response: Response) => {
    await this.usersService.updateRefreshToken(user._id.toString(), '');
    response.clearCookie('refresh_token');
    return 'ok';
  };
}
