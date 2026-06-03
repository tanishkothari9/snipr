This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.




1. Login/Signup page if signup successfull auto login the user.
2. main url shortener page where url user will be shorten the url.
3. dashboard where user will see all its shortened urls.



1. User goes to base url, user sees the page.tsx, this is the main page where user can shorten the url, user is automatically verified using ( /verify api endpoint), if user is not verified then user is redirected to login page.
if user is verified then user will be able to input the url and shorten it.

2. User inputs the long url , clicks on shorten url button, then api/shorten is called to shorten the url.
in the endpoint first user is verified and then link is created using then base64 encoding logic.

3. What happens if someone goes to baseurl/slug - > first in the route cachedURL is requested from redis and then click is recorded via api/log endpoint , if there is no cached url then we go to api/resolve endpoint this endpoint gets the url from the database and then puts in redis and redirects the user to long url.

