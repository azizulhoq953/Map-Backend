// import { JwtPayload } from 'jsonwebtoken';

// declare global {
//     namespace Express {
//         interface Request {
//             user: JwtPayload;
//         }
//     }
// }
import { JwtPayload } from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      user: JwtPayload & {
        userId: string;
        role: string;
        // add other JWT claims you expect
      };
   user?: {
    id: string;
    // other user info if needed
  };
    }
  }
}
