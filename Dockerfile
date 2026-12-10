FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG BASE_URL=/
ARG VITE_API_URL=http://localhost:3000
ARG VITE_API_TIMEOUT=5000
ARG VITE_ENC_KEY=

ENV BASE_URL=$BASE_URL
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_API_TIMEOUT=$VITE_API_TIMEOUT
ENV VITE_ENC_KEY=$VITE_ENC_KEY
RUN npm run build

FROM nginx:1.27-alpine-slim
WORKDIR /usr/share/nginx/html

RUN rm -rf ./*

COPY --from=builder /app/dist .

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]