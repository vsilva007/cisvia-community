package dev.smartstudio.cisvia.tasks;

import com.google.inject.AbstractModule;
import com.google.inject.Provider;
import com.google.inject.matcher.Matchers;
import com.google.inject.spi.ProvisionListener;

import dev.smartstudio.cisvia.controllers.BaseController;
import play.api.db.evolutions.DynamicEvolutions;
import play.db.ebean.DefaultEbeanConfig;
import play.db.ebean.EbeanConfig;
import play.db.ebean.EbeanDynamicEvolutions;
import dev.smartstudio.cisvia.utils.ApplicationStart;

public class InitTask extends AbstractModule {
	@Override
	protected void configure() {
		Provider<DynamicEvolutions> database = getProvider(DynamicEvolutions.class);
		bindListener(Matchers.any(), new ProvisionListener() {
			@Override
			public <T> void onProvision(ProvisionInvocation<T> provision) {
				Class<?> type = provision.getBinding().getKey().getTypeLiteral().getRawType();
				if (BaseController.class.isAssignableFrom(type)
						|| ScheduledJobs.class.isAssignableFrom(type)) {
					database.get();
				}
				provision.provision();
			}
		});
		bind(DynamicEvolutions.class).to(EbeanDynamicEvolutions.class).asEagerSingleton();
		bind(EbeanConfig.class).toProvider(DefaultEbeanConfig.EbeanConfigParser.class).asEagerSingleton();
		bind(ApplicationStart.class).asEagerSingleton();
		bind(ScheduledJobs.class).asEagerSingleton();
	}
}
