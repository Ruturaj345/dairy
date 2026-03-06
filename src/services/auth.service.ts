
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.model';
import UserMapping from '../models/user-mapping.model';
import crypto from "crypto";


class AuthService {

  async findUserByUsername(email: string) {
    try {
      const user: any = await User.findOne({
        where: { email },
        attributes: ['id', 'password', 'email'],
        raw: true
      });

      if (!user) {
        throw new Error('User not found');
      }

      const usermapping: any = await UserMapping.findOne({
        where: {
          user_id: user.id
        },
        attributes: ['role_id', 'client_id'],
        raw: true
      });

      if (!usermapping) {
        throw new Error('User mapping not found');
      }

      return {
        id: user.id,
        email: user.email,
        password: user.password,
        role_id: usermapping.role_id,
        client_id: usermapping.client_id
      };
    } catch (error) {
      throw new Error(`Error finding user: ${(error as Error).message}`);
    }
  };


  //  const createUserToken = async (
  //   email: string, password: string
  // ) => {
  //   try {
  //     const saltRounds = 10;
  //     const hashedPassword = await bcrypt.hash(password, saltRounds);

  //     return await User.create({
  //       email,
  //       password: hashedPassword,
  //     });
  //   } catch (error) {
  //     throw new Error(`Error creating user: ${(error as Error).message}`);
  //   }
  // };

  async validatePassword(
    password: string,
    hashedPassword: string
  ): Promise<boolean> {
    try {
      return await bcrypt.compare(password, hashedPassword);
    } catch (error) {
      throw new Error(`Error validating password: ${(error as Error).message}`);
    }
  };

  async generateToken(
    user_id: string,
    client_id: string,
    role: string,
    email: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      if (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET) {
        throw new Error("JWT secrets missing");
      }
      const accessToken = jwt.sign(
        {
          user_id,
          client_id,
          role,
          email,
        },
        process.env.JWT_ACCESS_SECRET,
        {
          expiresIn: '24h',
          algorithm: 'HS256',
        }
      );

      const refreshToken = jwt.sign(
        {
          user_id,
        },
        process.env.JWT_REFRESH_SECRET,
        {
          expiresIn: '7d',
          algorithm: 'HS256',
        }
      );

      jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET, {
        algorithms: ['HS256'],
      });

      jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, {
        algorithms: ['HS256'],
      });

      return { accessToken, refreshToken };
    } catch (error) {
      throw new Error(`Error generating tokens: ${(error as Error).message}`);
    }
  }

  verifyAccessToken(token: string) {
    try {
      return jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET as string
      );
    } catch (error) {
      throw new Error('Invalid or expired access token');
    }
  }

  verifyRefreshToken(token: string) {
    try {
      return jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET as string
      );
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }



  async generateOtp(digit: number = 6): Promise<string> {
    try {
      if (digit <= 0) {
        throw new Error("Digit must be greater than 0");
      }

      const min = Math.pow(10, digit - 1);
      const max = Math.pow(10, digit) - 1;

      const otp = crypto.randomInt(min, max + 1).toString();
      console.log(`Generated OTP: ${otp}`);
      return otp;
    } catch (error) {
      throw new Error(`Error generating OTP: ${(error as Error).message}`);
    }
  }
}

export default new AuthService();
