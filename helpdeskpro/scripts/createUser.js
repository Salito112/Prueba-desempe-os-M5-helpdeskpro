const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/helpdeskpro";

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    password: String,
    role: String,
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function createUsers() {
  try {
    console.log("🔌 Conectando a MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Conectado a MongoDB");

    const hashedPassword = await bcrypt.hash("demo123", 10);

    const clientExists = await User.findOne({ email: "cliente@demo.com" });
    if (!clientExists) {
      await User.create({
        name: "Cliente Demo",
        email: "cliente@demo.com",
        password: hashedPassword,
        role: "client",
      });
      console.log("✅ Usuario cliente creado: cliente@demo.com / demo123");
    } else {
      console.log("ℹ️  Usuario cliente ya existe");
    }

    const agentExists = await User.findOne({ email: "agente@demo.com" });
    if (!agentExists) {
      await User.create({
        name: "Agente Demo",
        email: "agente@demo.com",
        password: hashedPassword,
        role: "agent",
      });
      console.log("✅ Usuario agente creado: agente@demo.com / demo123");
    } else {
      console.log("ℹ️  Usuario agente ya existe");
    }

    console.log("\n✅ Proceso completado");
    console.log("\n📝 Credenciales de acceso:");
    console.log("Cliente: cliente@demo.com / demo123");
    console.log("Agente: agente@demo.com / demo123");

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

createUsers();