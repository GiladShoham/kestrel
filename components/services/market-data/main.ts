import { runEvery, startService } from '@kestrel/lib/service-host';
import { createMarketDataService, createPriceFeed } from './index';

const feed = createPriceFeed(new Date());

runEvery(1000, () => feed.tick(new Date()));
startService('market-data', createMarketDataService(feed));
