import  fs  from "node:fs/promises"
import  path  from "node:path"

const knowledgePath = path.join(process.cwd(), "knowledge");

async function readKnowledgeDirectory(directory)
{
    const entries = await fs.readdir(directory, {withFileTypes: true}); // meaning read from the directory and mention if its files or directories
    let documents = [];
    for (const entry of entries)
    {
        const fullPath = path.join(directory , entry.name);
        if (entry.isDirectory())
        {
            const nestedDocuments = await readKnowledgeDirectory(fullPath);
            documents.push(...nestedDocuments);
        }
        else if (entry.isFile() && entry.name.endsWith(".md"))
        {
            const content = await fs.readFile(fullPath, "utf-8");
            documents.push(
            {   
                slug: path.basename(entry.name, ".md"),
                category: path.relative(knowledgePath, directory),
                title: path.basename(entry.name, ".md"),
                content
            });
        }
    }
    return (documents);
}

export async function getAllKnowledgeDocs()
{
    const documents = await readKnowledgeDirectory(knowledgePath);
    return (documents);
}

export async function getKnowledgeDocBySlug(slug)
{
    const documents = await getAllKnowledgeDocs();
    return documents.find(document => document.slug === slug) || null;
}