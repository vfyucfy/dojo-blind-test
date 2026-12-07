import { mkdir, readFile, writeFile } from "fs/promises";

const openapi = JSON.parse(
  await readFile(new URL("../openapi.json", import.meta.url), "utf-8")
);

const targetDirectory = "src/lib/spotify/model";

async function generateSpotifyClient() {
  console.log("\nLaunched generate-spotify-client script");
  console.log('Generating Spotify client from OpenApi spec file...\n')
  await mkdir(targetDirectory, { recursive: true }); // Generate target directory

  const schemas = openapi.components.schemas;
  const typesToGenerate = Object.keys(schemas);

  for (const typeName of typesToGenerate) {
    const typeSchema = schemas[typeName];
    generateType(typeName, typeSchema);
  }
}

function generateType(typeName, typeSchema) {  
  console.log(`Generating type ${typeName}...`);

  const generatedCode = getGeneratedCode(typeName, typeSchema);

  writeFile(`${targetDirectory}/${typeName}.ts`, generatedCode);
}

//Import
function getGeneratedCode(typeName, typeSchema) {
  const imports = new Set();
  const generatedType = getGeneratedType(typeSchema, imports);

  const importLines = [];
  for (const importedType of imports) {
    importLines.push(`import { ${importedType} } from "./${importedType}";`);
  }

  const declaration = `export type ${typeName} = ${generatedType};`;

  if (importLines.length === 0) {
    return `${declaration}\n`;
  }

  return `${importLines.join("\n")}\n\n${declaration}\n`;
}

function getGeneratedType(typeSchema, imports) {
  if (typeof typeSchema.$ref === "string") {
    const referencedType = typeSchema.$ref.split("/").pop();
    imports.add(referencedType);
    return referencedType;
  }

  //Intersection
  if (Array.isArray(typeSchema.allOf) && typeSchema.allOf.length > 0) {
    const partTypes = [];
  
    for (const partSchema of typeSchema.allOf) {
      const partType = getGeneratedType(partSchema, imports);
  
      if (partType === "") {
        return "";
      }
  
      partTypes.push(partType);
    }
  
    return partTypes.join(" & ");
  }

  //Union
  if (Array.isArray(typeSchema.oneOf) && typeSchema.oneOf.length > 0) {
    const partTypes = [];
  
    for (const partSchema of typeSchema.oneOf) {
      const partType = getGeneratedType(partSchema, imports);
  
      if (partType === "") {
        return "";
      }
  
      partTypes.push(partType);
    }
  
    return `(${partTypes.join(" | ")})`;
  }

  const schemaType = typeSchema.type;
  const schemaProp = typeSchema.properties;

  // TO DO: Generate typescript code from schema
  switch (schemaType) {
    case "number":
      return "number";
    case "integer":
      return "integer";
    case "string": {
      const values = typeSchema.enum;
      //Enumérations
      if (Array.isArray(values) && values.length > 0) {
        return values.map(value => JSON.stringify(value)).join(" | ");
      }
      
      return "string";
    }
    case "boolean":
      return "boolean";
    case "array":
      if (typeSchema.items == null) {
        return "";
      }
      //Tableaux
      const itemType = getGeneratedType(typeSchema.items, imports);
      
      if (itemType === "") {
        return "";
      }
      
      return `${itemType}[]`;
    case "object": {
      const properties = typeSchema.properties;
      
      if (properties == null) {
        return "";
      }
      //Champs requis
      const required = typeSchema.required ?? [];
      const lines = [];
      
      for (const [name, propertySchema] of Object.entries(properties)) {
        const propertyType = getGeneratedType(propertySchema, imports);
      
        if (propertyType !== "") {
          const propertyName = /^[A-Za-z_$][\w$]*$/.test(name)
            ? name
            : JSON.stringify(name);
      
          let optionalMark;
          if (required.includes(name)) {
            optionalMark = "";
          } else {
            optionalMark = "?";
          }
      
          lines.push(`  ${propertyName}${optionalMark}: ${propertyType};`);
        }
      }
      
      return `{\n${lines.join("\n")}\n}`;
    }
    default:
      return "";
  }
}

generateSpotifyClient();