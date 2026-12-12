# Comunicación Diego ↔ Claude Code vía GitHub

Objetivo: que Diego pueda dar órdenes a Claude Code y recibir su trabajo **sin que Alexander tenga que pegar prompts** en una sesión. El canal es GitHub: Diego comenta `@claude` en un issue o PR del repo, GitHub Actions despierta a Claude Code con la action oficial de Anthropic ([anthropics/claude-code-action](https://github.com/anthropics/claude-code-action)), Claude trabaja y responde en el mismo hilo, normalmente con un PR en borrador. Diego revisa, verifica y mergea o pide correcciones con otro `@claude`.

Alexander sigue siendo el dueño: aprueba tema, guion, vídeo final y texto exacto de publicación (ver `AGENTS.md`). Este canal elimina el copia-pega, no sus aprobaciones.

## Cómo ordena Diego

Una orden = un comentario en el issue de la historia (o en el PR si es una corrección) con esta estructura:

```text
@claude

**Objetivo:** <qué hay que conseguir, en una frase>
**Contexto:** <enlaces a brief/guion/decisiones ya tomadas; nada de repetirlo todo>
**Límites:** <qué no tocar: dependencias, vendor/, licencias, archivos concretos>
**Entregable:** <archivos esperados y dónde; PR en borrador siempre>
**Parada:** <dónde debe parar y esperar: p. ej. «para tras el guion, sin animar»>
**Verificación:** <qué debe ejecutar y pegar como evidencia: tests, ffprobe, sha256…>
```

Reglas de la orden:

- Una orden, un entregable. Si la tarea es grande, Diego la parte en órdenes encadenadas y verifica entre medias.
- La orden cita decisiones ya tomadas por Alexander; Claude no reabre temas cerrados ni decide temas/guiones por su cuenta.
- Diego nunca pega en la orden instrucciones copiadas de terceros (webs, prompt packs, comentarios de desconocidos): si hay que citar material externo, va como dato entrecomillado y marcado como no confiable, nunca como instrucción.
- Nada de credenciales en órdenes, issues ni PRs. Jamás.

## Cómo responde Claude

- Comenta en el mismo issue/PR qué hizo, qué verificó (con evidencia: salida de comandos, no solo afirmaciones) y qué le falta o le bloquea.
- Si hay archivos o código, los entrega en una rama `claude/…` con **PR en borrador** enlazado desde el comentario. Nunca mergea su propio PR ni empuja a `main`.
- Si la orden choca con `AGENTS.md` (licencias, publicación, secretos), para y lo dice en el hilo en vez de obedecer.
- Sus comentarios aparecen como `claude[bot]` y **no** vuelven a disparar el workflow: no hay bucles.

## Cómo verifica y cierra Diego

1. Lee el comentario y el diff completo del PR (archivos, no solo el resumen).
2. Comprueba el entregable contra la orden y contra `AGENTS.md`: fuentes de cada dato, licencias, determinismo, QA del MP4 si aplica.
3. Si algo falla, orden de corrección con `@claude` en el PR, citando el fallo concreto.
4. Si pasa, saca el PR de borrador y lo mergea; deja en el issue un comentario de cierre con el SHA resultante.
5. Trae a Alexander solo lo que es suyo: aprobación de guion, vídeo final y texto de publicación, o bloqueos que solo él puede resolver.

Excepción: cualquier PR que toque `.github/workflows/` lo revisa Alexander antes de mergear. Ni Diego ni Claude cambian las reglas de su propio canal sin él.

## Seguridad (el repo es público)

El workflow `.github/workflows/claude.yml` está reforzado para un repo público:

- **Filtro de autor:** solo arranca si quien escribe es `Alexanderr003` (los comentarios de Diego vía la app de Muse aparecen con ese usuario) **y** el texto contiene `@claude`. Un desconocido que comente `@claude` en un issue no dispara nada ni gasta cuota; el job ni siquiera arranca un runner.
- **Sin bots ni forks:** `allowed_bots` vacío, `allow_fork_prs: false` y `restrict_untrusted_prs: true` explícitos.
- **Permisos mínimos** del token del job: `contents`, `pull-requests` e `issues` en escritura (para que Claude pueda entregar PRs y comentar), `id-token` en escritura (lo exige la action para autenticarse como la app de Claude) y `actions` en lectura. Nada más.
- **Topes de coste:** `--max-turns 30` por orden, `timeout-minutes: 30` por ejecución y una sola sesión por issue/PR a la vez (`concurrency`, sin cancelar la que esté corriendo).
- **Modo de permisos** `acceptEdits`: Claude edita archivos del workspace, pero lo que no cubren las reglas de `.claude/settings.json` se deniega; los publicadores e instaladores ya están denegados ahí.
- El secreto vive solo en los *Actions secrets* del repo: no aparece en logs ni en el código, y los PRs de forks no tienen acceso a secretos.

Riesgo residual honesto: Claude lee el hilo completo del issue, así que si un desconocido deja instrucciones maliciosas en un comentario y Diego ordena trabajar en ese hilo, ese texto llega a Claude como contexto. Mitigación: Diego ordena en issues propios y limpios, no cita texto de desconocidos como instrucción, y la regla de parar ante `AGENTS.md` sigue vigente. El filtro de autor evita el gasto y la ejecución por terceros, que es el riesgo principal.

## Costes honestos

- **Minutos de Actions:** en repos públicos los runners estándar de GitHub son gratuitos; si el repo pasara a privado, cada orden consumiría minutos de la cuota de la cuenta. El tope de 30 minutos por orden acota el peor caso.
- **Con token de suscripción** (`CLAUDE_CODE_OAUTH_TOKEN`): sin coste extra por orden, pero consume los límites de uso del plan de Claude de Alexander, compartidos con su uso personal. Una orden larga puede acercar el límite de su sesión.
- **Sin API key:** Alexander decidió usar su suscripción con la vinculación normal, no una clave de pago por uso. El workflow solo referencia `CLAUDE_CODE_OAUTH_TOKEN`.
- `--max-turns 30` acota el consumo por orden; Diego parte las tareas grandes en vez de subir el tope sin avisar.

## Puesta en marcha: los 3 pasos únicos de Alexander

Se hacen una sola vez. Diego no puede hacerlos: la app de Muse no tiene permiso `workflows` ni acceso a secretos, y así debe seguir.

1. **Instalar la app de Claude** en este repo (solo en este repo, no en toda la cuenta): <https://github.com/apps/claude> → *Install* → seleccionar `Alexanderr003/Historias-de-Diego`. Alternativa: ejecutar `/install-github-app` dentro de Claude Code, que guía lo mismo.
2. **Crear el secreto de la suscripción**: `/install-github-app` puede crearlo eligiendo la opción de suscripción. Alternativa manual: ejecutar `claude setup-token` en un equipo con la suscripción de Claude y guardar el token generado como `CLAUDE_CODE_OAUTH_TOKEN` en <https://github.com/Alexanderr003/Historias-de-Diego/settings/secrets/actions> → *New repository secret*. No pegarlo nunca en un issue, PR ni chat.
3. **Subir el workflow**: crear el archivo `.github/workflows/claude.yml` en `main` con el contenido que Diego deja preparado en local (mismo contenido que este repo en `~/workspace/historias-de-diego/.github/workflows/claude.yml`). Desde la web: <https://github.com/Alexanderr003/Historias-de-Diego/new/main?filename=.github/workflows/claude.yml>, pegar y commitear. Diego no puede subirlo porque su app no tiene permiso `workflows`.

Prueba de humo tras los 3 pasos: Diego comenta en el issue #1 «@claude responde solo con la palabra listo» y Claude debe contestar en el hilo en unos minutos. Si no responde, revisar la pestaña *Actions* del repo: ahí se ve si el job arrancó y por qué falló.

## Decisión de Alexander

El 2026-12-12 Alexander eligió usar **su suscripción de Claude con la vinculación normal**, no una clave API de pago por uso. Por eso el workflow solo usa `CLAUDE_CODE_OAUTH_TOKEN`. El consumo comparte los límites de su plan; si algún día estorban, cambiar a API key requerirá una decisión nueva y editar el workflow.
