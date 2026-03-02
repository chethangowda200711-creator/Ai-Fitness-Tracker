import { Context } from "koa"
import { analyzeImage } from "../services/image-analysis-service"

export default {
    async analyze(ctx: Context) {
        const file = ctx.request.files?.image as any;
        if (!file) return ctx.badRequest('No image uploaded');

        // Basic validation for the file property
        if (!file.filepath) {
            return ctx.badRequest('Invalid image file: missing filepath');
        }

        const filepath = file.filepath;

        try {
            const result = await analyzeImage(filepath)
            return ctx.send({ success: true, result })
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Unknown error";
            ctx.internalServerError("Analysis failed",
                { error: message })
        }
    }
}
