import app from '../hono/hono';
import result from '../model/result';
import settingService from '../service/setting-service';
import userContext from "../security/user-context";
import BizError from '../error/biz-error';
import constant from '../const/constant';
import { t } from '../i18n/i18n';
import verifyUtils from '../utils/verify-utils';
import accountService from '../service/account-service';
import { isDel } from '../const/entity-const';

app.put('/setting/set', async (c) => {
	await settingService.set(c, await c.req.json());
	return c.json(result.ok());
});

app.get('/setting/query', async (c) => {
	const setting = await settingService.get(c);
	return c.json(result.ok(setting));
});

app.on(['GET', 'PUT'], '/setting/recipientForwarding', async (c) => {
	if (!c.env.admin || userContext.getUser(c)?.email !== c.env.admin) {
		throw new BizError(t('unauthorized'), 403);
	}

	const hub = c.env.ws.getByName(constant.RECIPIENT_FORWARD_HUB);
	if (c.req.method === 'GET') {
		return c.json(result.ok(await hub.getRecipientForwarding() ?? {}));
	}

	const form = await c.req.json();
	const recipient = typeof form?.recipient === 'string' ? form.recipient.trim().toLowerCase() : '';
	const destination = typeof form?.destination === 'string' ? form.destination.trim() : null;
	if (!verifyUtils.isEmail(recipient) || destination === null ||
		(destination && (!verifyUtils.isEmail(destination) || destination.toLowerCase() === recipient))) {
		throw new BizError(t('notEmail'), 400);
	}

	if (destination) {
		const account = await accountService.selectByEmailIncludeDel(c, recipient);
		if (!account || account.isDel === isDel.DELETE) {
			throw new BizError(t('recipientForwardingMissingMailbox'), 400);
		}
	}

	return c.json(result.ok(await hub.updateRecipientForwarding(recipient, destination)));
});

app.get('/setting/websiteConfig', async (c) => {
	const setting = await settingService.websiteConfig(c);
	return c.json(result.ok(setting));
})

app.put('/setting/setBackground', async (c) => {
	const key = await settingService.setBackground(c, await c.req.json());
	return c.json(result.ok(key));
});

app.delete('/setting/deleteBackground', async (c) => {
	await settingService.deleteBackground(c);
	return c.json(result.ok());
});

app.put('/setting/setBlacklist', async (c) => {
	const setting = await settingService.setBlacklist(c, await c.req.json());
	return c.json(result.ok(setting));
})

