# -----------------------
# Étape 1 : builder
# -----------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Installer bash, git et curl
RUN apk add --no-cache bash git curl

# Copier package.json et package-lock.json
COPY package*.json ./

# Copier le dossier Prisma pour générer le client
COPY prisma ./prisma/

# Installer toutes les dépendances (prod + dev)
RUN npm install --legacy-peer-deps

# Générer Prisma client
RUN npx prisma generate

# Installer TypeScript et ts-node globalement
RUN npm install -g typescript ts-node ts-node-dev

# Copier le reste du code
COPY . .

# Compiler TypeScript
RUN tsc

# -----------------------
# Étape 2 : image finale
# -----------------------
FROM node:20-alpine

WORKDIR /app

# Copier les fichiers nécessaires depuis le builder
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

EXPOSE 5000

CMD ["node", "dist/index.js"]

