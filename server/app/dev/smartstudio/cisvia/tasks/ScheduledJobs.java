package dev.smartstudio.cisvia.tasks;

import com.typesafe.config.Config;
import dev.smartstudio.cisvia.services.*;
import play.Logger;
import play.api.db.evolutions.DynamicEvolutions;
import play.inject.ApplicationLifecycle;
import javax.inject.Inject;
import javax.inject.Singleton;
import java.time.Duration;
import java.time.ZonedDateTime;
import java.util.concurrent.*;

@Singleton
public class ScheduledJobs {
    private final ScheduledExecutorService worker = Executors.newSingleThreadScheduledExecutor();

    @Inject
    public ScheduledJobs(ApplicationLifecycle lifecycle, DynamicEvolutions database, Config config) {
        lifecycle.addStopHook(() -> {
            worker.shutdownNow();
            return CompletableFuture.completedFuture(null);
        });
        repeat(1, () -> new ChargeOrderService().checkAutomaticExpiration());
        repeat(1, DemoTokenService::cleanExpired);
        repeat(60, dev.smartstudio.cisvia.security.Sessions::cleanExpired);
        repeat(15, () -> new LockService().deleteTenMinutesOlder());
        if (config.getBoolean("demo.enabled")) repeat(30, () -> new DemoCleanupService(config).clean());
        scheduleMidnight();
    }

    private void repeat(int minutes, Runnable task) {
        worker.scheduleWithFixedDelay(() -> run(task), minutes, minutes, TimeUnit.MINUTES);
    }

    private void scheduleMidnight() {
        ZonedDateTime now = ZonedDateTime.now();
        long delay = Duration.between(now, now.toLocalDate().plusDays(1).atStartOfDay(now.getZone())).toMillis();
        worker.schedule(() -> {
            run(() -> new OrderService().historicize());
            run(() -> new ChargeOrderService().historicize());
            run(() -> new PlanningService().historicize());
            if (!worker.isShutdown()) scheduleMidnight();
        }, delay, TimeUnit.MILLISECONDS);
    }

    private void run(Runnable task) {
        try { task.run(); }
        catch (RuntimeException error) { Logger.error("Scheduled operation failed", error); }
    }
}
