FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ARG VITE_API_URL=""
ARG VITE_PHONE_NUMBER="+33 1 23 45 67 89"
ENV VITE_API_URL=$VITE_API_URL VITE_PHONE_NUMBER=$VITE_PHONE_NUMBER
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
