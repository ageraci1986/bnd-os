/**
 * Card-comment email notification.
 *
 * Visual language mirrors the invitation email (table-based layout,
 * inline styles, brand gradient) so users get a consistent NexusHub
 * inbox treatment.
 *
 * SECURITY: every dynamic value passes through `escapeHtml` before
 * being embedded. The comment preview is *plain text* (not markdown
 * HTML) — clients render HTML in unpredictable ways and stripping
 * markdown keeps the email predictable and safer.
 */
import 'server-only';

interface CommentEmailParams {
  readonly recipientFirstName: string;
  readonly authorDisplayName: string;
  readonly cardShortRef: number;
  readonly cardTitle: string;
  readonly projectName: string;
  readonly clientName: string;
  /** Already plain-text, already truncated to ~200 chars. */
  readonly commentBodyPreview: string;
  readonly commentUrl: string;
}

export interface CommentEmail {
  readonly subject: string;
  readonly text: string;
  readonly htmlSanitized: string;
}

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const AURORA_LINE = 'linear-gradient(90deg, #1A4BFF 0%, #FF2E63 55%, #FFE000 100%)';
const COBALT = '#060D1F';
const YELLOW = '#FFE000';
const BLUE = '#1A4BFF';
const TEXT_MAIN = COBALT;
const TEXT_MUTED = '#6B7280';
const TEXT_GHOST = '#9CA3AF';
const BG_CANVAS = '#EEF0F8';
const BG_CARD = '#FFFFFF';
const BORDER_LIGHT = '#E5E7EB';
const FONT_STACK =
  // Guillemets simples obligatoires : la pile est injectée dans des attributs style="…".
  "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

export function renderCommentNotificationEmail(params: CommentEmailParams): CommentEmail {
  const {
    recipientFirstName,
    authorDisplayName,
    cardShortRef,
    cardTitle,
    projectName,
    clientName,
    commentBodyPreview,
    commentUrl,
  } = params;

  const subject = `[BND OS] ${authorDisplayName} a commenté « ${cardTitle} »`;

  const text = [
    `Salut ${recipientFirstName},`,
    ``,
    `${authorDisplayName} vient de commenter la carte #${cardShortRef} · ${cardTitle} dans le projet ${projectName} (${clientName}).`,
    ``,
    `> ${commentBodyPreview}`,
    ``,
    `Voir le commentaire :`,
    commentUrl,
    ``,
    `Tu reçois cet email parce que tu es assigné à cette carte.`,
    `L'équipe BND OS`,
  ].join('\n');

  const recipientE = escapeHtml(recipientFirstName);
  const authorE = escapeHtml(authorDisplayName);
  const cardTitleE = escapeHtml(cardTitle);
  const projectE = escapeHtml(projectName);
  const clientE = escapeHtml(clientName);
  const previewE = escapeHtml(commentBodyPreview);
  const urlE = escapeHtml(commentUrl);
  const subjectE = escapeHtml(subject);

  const htmlSanitized = `<!doctype html>
<html lang="fr" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${subjectE}</title>
</head>
<body style="margin:0;padding:0;background:${BG_CANVAS};font-family:${FONT_STACK};">
  <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background:${BG_CANVAS};padding:32px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" border="0" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:${BG_CARD};border:1px solid ${BORDER_LIGHT};border-radius:2px;">
          <tr>
            <td style="height:3px;background:${BLUE};background-image:${AURORA_LINE};font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:24px 32px 0 32px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td height="40" align="center" style="background:${COBALT};border-radius:2px;padding:0 12px;color:#ffffff;font-weight:900;font-size:18px;letter-spacing:-0.5px;font-family:${FONT_STACK};line-height:40px;">BND<span style="color:${YELLOW};font-size:11px;vertical-align:top;">&#10022;</span></td>
                  <td style="padding-left:12px;vertical-align:middle;">
                    <div style="font-size:10px;letter-spacing:1.6px;text-transform:uppercase;color:${TEXT_MUTED};font-weight:700;">OS &middot; Agency operating system</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px 8px 32px;">
              <h1 style="margin:0 0 8px 0;font-family:${FONT_STACK};font-weight:900;font-size:22px;line-height:1.2;letter-spacing:-0.5px;text-transform:uppercase;color:${TEXT_MAIN};">
                Salut ${recipientE},
              </h1>
              <p style="margin:0;font-family:${FONT_STACK};font-size:14px;line-height:1.6;color:${TEXT_MUTED};">
                <strong style="color:${TEXT_MAIN};font-weight:700;">${authorE}</strong> vient de commenter la carte
                <strong style="color:${TEXT_MAIN};font-weight:700;">#${cardShortRef} · ${cardTitleE}</strong>
                dans le projet <strong style="color:${TEXT_MAIN};font-weight:700;">${projectE}</strong> (${clientE}).
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px 0 32px;">
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background:#FAFBFC;border-left:3px solid ${BLUE};border-radius:2px;">
                <tr>
                  <td style="padding:14px 18px;font-family:${FONT_STACK};font-size:14px;color:${TEXT_MAIN};line-height:1.55;white-space:pre-wrap;">${previewE}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px 8px 32px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="border-radius:2px;background:${YELLOW};">
                    <a href="${urlE}" style="display:inline-block;padding:12px 28px;font-family:${FONT_STACK};font-size:13px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:${COBALT};text-decoration:none;border-radius:2px;">Voir le commentaire →</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px 28px 32px;">
              <hr style="border:0;border-top:1px solid ${BORDER_LIGHT};margin:0 0 16px 0;">
              <p style="margin:0;font-family:${FONT_STACK};font-size:11px;line-height:1.6;color:${TEXT_GHOST};">
                Tu reçois cet email parce que tu es assigné à cette carte.<br>
                L'équipe BND OS
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, htmlSanitized };
}
