import fs from "fs";
import path from "path";

const SECRET_PATTERNS = [
  { name: "Anthropic API Key", regex: /sk-ant-api[a-zA-Z0-9-_]{20,}/i },
  { name: "OpenAI API Key", regex: /sk-[a-zA-Z0-9]{20,}/i },
  { name: "Google/Gemini API Key", regex: /AIzaSy[a-zA-Z0-9-_]{33}/i },
  { name: "Hardcoded Bearer Token", regex: /Bearer\s+['"][a-zA-Z0-9._-]{20,}['"]/i },
  { name: "Hardcoded Secret/Key Assignment", regex: /(api_key|apikey|secret_key|auth_token)\s*=\s*['"][a-zA-Z0-9-_]{8,}['"]/i },
];

const IGNORED_PATHS = ["node_modules", "dist", "data", ".git"];

function scanDirectory(dirPath: string): { violations: string[]; scannedFiles: number } {
  let violations: string[] = [];
  let scannedFiles = 0;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (IGNORED_PATHS.some((ignored) => fullPath.includes(ignored))) {
      continue;
    }

    if (entry.isDirectory()) {
      const result = scanDirectory(fullPath);
      violations = violations.concat(result.violations);
      scannedFiles += result.scannedFiles;
    } else if (entry.isFile() && /\.(ts|js|json|md)$/i.test(entry.name)) {
      if (entry.name === "check-secrets.ts") continue;

      scannedFiles++;
      const content = fs.readFileSync(fullPath, "utf-8");

      for (const pattern of SECRET_PATTERNS) {
        if (pattern.regex.test(content)) {
          violations.push(
            `❌ [SEGURANÇA] Possível segredo ("${pattern.name}") detectado no arquivo: ${fullPath}`
          );
        }
      }
    }
  }

  return { violations, scannedFiles };
}

function checkGitIgnore(): string[] {
  const violations: string[] = [];
  const gitignorePath = path.join(process.cwd(), ".gitignore");

  if (!fs.existsSync(gitignorePath)) {
    violations.push("❌ Arquivo .gitignore não foi encontrado no projeto.");
    return violations;
  }

  const content = fs.readFileSync(gitignorePath, "utf-8");

  if (!content.includes(".env")) {
    violations.push("❌ .gitignore deve conter a regra .env");
  }

  if (!content.includes("data/")) {
    violations.push("❌ .gitignore deve conter a regra data/");
  }

  return violations;
}

console.log("🔒 Executando verificação de segurança de chaves, tokens e credenciais...\n");

const gitignoreViolations = checkGitIgnore();
const { violations, scannedFiles } = scanDirectory(path.join(process.cwd(), "src"));

const allViolations = [...gitignoreViolations, ...violations];

console.log(`✓ Verificados ${scannedFiles} arquivos de código.`);

if (allViolations.length > 0) {
  console.error("\n🛑 Falha de verificação de segurança:\n");
  allViolations.forEach((v) => console.error(v));
  console.error("\nRemova chaves hardcodadas e utilize variáveis de ambiente (.env).\n");
  process.exit(1);
} else {
  console.log("✅ Nenhuma chave ou token hardcodado foi encontrado. Regras de segurança respeitadas!\n");
  process.exit(0);
}
