import { getAllKnowledgeDocs } from "./knowledge.service"; 
import { getKnowledgeDocBySlug } from "./knowledge.service";

export async function getKnowledgedocs(req, res)
{
    const documents = await getAllKnowledgeDocs();
    res.json({
        success: true,
        count: documents.length,
        data: documents
    });
}

export async function getOneKnowledgeDocBySlug(req, res)
{
    const { slug } = req.params;
    const document = await getKnowledgeDocBySlug(slug);
    if (!document)
    {
        return res.status(404).json({
            success: false,
            message: "Knowledge document not found"
        });
    }
    res.json({
        success: true,
        data: document
    });
}