// import {
//   // GetServerSidePropsContext,
//   NextApiRequest,
//   NextApiResponse,
// } from 'next'
// import { /*getServerSession,*/ type NextAuthOptions } from 'next-auth'
// import NextAuth from 'next-auth/next'

// export const config = {
//   secret: process.env.NEXTAUTH_SECRET,
//   theme: {
//     logo: 'https://next-auth.js.org/img/logo/logo-sm.png',
//     colorScheme: 'light',
//     brandColor: '#0000FF',
//     buttonText: 'Sign in',
//   },
//   cookies: {
//     state: {
//       name: 'state',
//       options: {
//         httpOnly: true,
//         sameSite: 'lax',
//         path: '/',
//         secure: true,
//         maxAge: 900,
//       },
//     },
//     pkceCodeVerifier: {
//       name: 'code_verifier',
//       options: {
//         httpOnly: true,
//         sameSite: 'lax',
//         path: '/',
//         secure: true,
//         maxAge: 900,
//       },
//     },
//     sessionToken: {
//       name: 'session_token',
//       options: {
//         httpOnly: true,
//         sameSite: 'lax',
//         path: '/',
//         secure: true,
//       },
//     },
//   },
//   providers: [
//     {
//       id: 'athena',
//       name: 'Athena',
//       type: 'oauth',
//       version: '2.0',
//       authorization: {
//         params: {
//           scope: 'user/Patient.read user/Provider.read',
//           client_id: '0oam5rpiofDT92b1x297',
//           redirect_uri:
//             'https://b687-158-140-191-1.ngrok-free.app/api/auth/callback/athena',
//           state: 'state',
//           code_challenge_method: 'S256',
//           code_challenge: 'asdasdas',
//         },
//         url: 'https://api.preview.platform.athenahealth.com/oauth2/v1/authorize',
//       },
//       token: {
//         async request(context) {
//           const tokens = await fetch(
//             `https://api.preview.platform.athenahealth.com/oauth2/v1/token`,
//             {
//               method: 'post',
//               body: `code=${context.params.code}&state=${
//                 context.params.state
//               }&client_id=0oam5rpiofDT92b1x297&code_verifier=${'asdas'}&grant_type=authorization_code&redirect_uri=https://b687-158-140-191-1.ngrok-free.app`,
//               headers: {
//                 Accept: 'application/json',
//                 'Content-Type': 'application/x-www-form-urlencoded',
//               },
//             }
//           ).then((res) => res.json())

//           console.log(tokens)
//           return { tokens }
//         },
//         url: 'https://api.preview.platform.athenahealth.com/oauth2/v1/token',
//       },
//       userinfo: {
//         url: 'https://api.preview.platform.athenahealth.com/v1/195900/ping',
//         async request(context) {
//           console.log(context, 'profile')

//           return {}
//         },
//       },

//       // token: 'https://api.preview.platform.athenahealth.com/oauth2/v1/token',

//       // accessTokenUrl: 'https://api.platform.athenahealth.com/oauth2/v1/token',
//       // requestTokenUrl: 'https://api.platform.athenahealth.com/oauth2/v1/token',
//       // profileUrl: 'https://www.googleapis.com/oauth2/v1/userinfo?alt=json',

//       async profile(profile: any, tokens: any) {
//         console.log('profile')
//         return {
//           id: profile.id,
//           name: profile.name,
//           email: profile.email,
//           image: profile.picture,
//         }
//       },
//       clientId: '0oam5rpiofDT92b1x297',
//     },
//   ],

//   pages: {
//     signIn: '/auth/sign-in',
//   },
//   callbacks: {
//     async session({ session, token, user }) {
//       console.log('test', session)
//       return session
//     },
//   },
// } satisfies NextAuthOptions

// export default async function auth(req: NextApiRequest, res: NextApiResponse) {
//   if (req?.query?.nextauth?.includes('callback') && req.method === 'POST') {
//     console.log('Handling callback request from my Identity Provider', req.body)
//   }

//   // Get a custom cookie value from the request
//   const someCookie = req.cookies['some-custom-cookie']

//   console.log('test')
//   return await NextAuth(req, res, config)
// }
