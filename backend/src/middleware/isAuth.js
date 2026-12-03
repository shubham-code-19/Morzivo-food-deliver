import jwt  from 'jsonwebtoken';

const isAuth=(req,res,next)=>{
    try {
        const token=req.cookies.token;
        if(!token){
            return res.status(401).json({
                success:false,
                message:"inavliad or expired token"
            })
        }

        const decodeToken=jwt.verify(token,process.env.JWT_SECRET);
        
        req.userId=decodeToken.userID;
        next();
    }
        catch (error) {
            return res.status(401).json({
                success:false,
                message:"invalid or expired token"
            })
        }
    }
export default isAuth;