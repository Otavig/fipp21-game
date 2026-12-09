export default function tratar(handler) {
    return (req, res, next) => Promise.resolve(handler(req, res)).catch(next);
}
