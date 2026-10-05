import axios from 'axios';

import { info } from '../util/log.js';
import { tryGetConfig } from '../util/config.js';

import { snippetGetTitle } from './getTitle.js';
import type { SnippetGetTitleOptions } from './getTitle.js';
import { snippetGetVersion } from './getVersion.js';
import type { SnippetGetVersionOptions } from './getVersion.js';

type SnippetPublishVersionOptions = SnippetGetTitleOptions & SnippetGetVersionOptions;

const versions: Record<string, string> = {};

/** publish given version as last version of given snippet */
export async function snippetPublishVersion (options: SnippetPublishVersionOptions) {
  const config = tryGetConfig();
  const publish = config?.publish;
  if (!publish?.use) return;
  const url = `${publish.url.replace(/\/$/u, '')}/wp-json/izi-cerfa/v1/version/publish`;

  const title = await snippetGetTitle(options);
  const version = await snippetGetVersion(options);

  if (!title || !version) {
    info('cannot publish version for this snippet, title or version missing', { options, title, version });
    return;
  }

  if (versions[title] === version) return;
  versions[title] = version;

  return await axios({
    method: 'POST',
    headers: {
      'x-izi-cerfa-auth': publish.auth,
    },
    data: { name: title, version },
    url
  }).then(result => {
    info('snippetPublishVersion', { title, version }, result.data);
    return result;
  }, error => {
    info('snippetPublishVersion ERROR', options, error.message);
    return null;
  });
}
