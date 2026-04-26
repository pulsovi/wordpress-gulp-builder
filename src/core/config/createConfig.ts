export async function createConfig() {
  const module = await import('../../../dist/builder/util/config.js');
  module.createConfig();
}
