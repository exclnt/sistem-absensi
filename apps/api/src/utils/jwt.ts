import  jwt, { verify }  from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || 'secret_fallback';

export const jwtUtils = {
  generateToken: (payload: {id: string, email: string})=>{
    return jwt.sign(payload,SECRET, {expiresIn: '1d'})
  },
  verifyToken: (token:string)=>{
    return verify(token,SECRET)
  }
};