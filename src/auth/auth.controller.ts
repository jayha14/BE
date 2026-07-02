import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import { LoginDto } from 'src/auth/dto/login.dto';
import { AuthService } from 'src/auth/auth.service';
import { ApiPublicOperation } from 'src/common/decorators/swagger.decorator';
import { Public, ResponseMessage, User } from 'src/decorator/customize';
import { RolesService } from 'src/roles/roles.service';
import { RegisterUserDto } from 'src/users/dto/create-user.dto';
import { IUser } from 'src/users/users.interface';
import { UsersService } from 'src/users/users.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
    private readonly roleService: RolesService,
  ) {}

  @Public()
  @UseGuards(AuthGuard('local'))
  @Post('/login')
  @ApiPublicOperation('Login with username and password')
  @ApiBody({ type: LoginDto })
  @ResponseMessage('Login success')
  handleLogin(@Request() req, @Res({ passthrough: true }) response: Response) {
    return this.authService.login(req.user, response);
  }

  @Get('/profile')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get current user profile from JWT' })
  getProfile(@Request() req) {
    return req.user;
  }

  @Get('/account')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get account with permissions' })
  @ResponseMessage('Get account')
  async getAccount(@User() user: IUser) {
    const role = (await this.roleService.findOne(user.role._id)) as any;
    user.permissions = role.permissions;
    return { user };
  }

  @Public()
  @Get('/refresh')
  @ApiPublicOperation('Refresh access token using refresh_token cookie')
  @ApiCookieAuth('refresh_token')
  @ResponseMessage('Get user by refresh token')
  handleRefreshToken(
    @Request() req,
    @Res({ passthrough: true }) response: Response,
  ) {
    const refresh_token = req.cookies['refresh_token'];
    return this.authService.processNewToken(refresh_token, response);
  }

  @Public()
  @Post('/register')
  @ApiPublicOperation('Register a new user')
  @ResponseMessage('Register a new user ')
  handleRegister(@Body() registerUserDto: RegisterUserDto) {
    return this.usersService.register(registerUserDto);
  }

  @Post('/logout')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Logout and clear refresh token cookie' })
  @ResponseMessage('Logout user')
  handleLogout(
    @User() user: IUser,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.authService.processLogout(user, response);
  }
}
