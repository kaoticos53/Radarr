# 02 — Mapa de Clases: Mensajería, Comandos y Jobs

Cobertura: bus de eventos interno (`NzbDrone.Common.Messaging`, `NzbDrone.Core.Messaging.Events`), cola y ejecución de comandos (`NzbDrone.Core.Messaging.Commands`), planificador de tareas (`NzbDrone.Core.Jobs`) y difusión en tiempo real (`NzbDrone.SignalR`).

---

## 1. Bus de Eventos, Cola de Comandos y Tareas Programadas

```mermaid
classDiagram
    class IMessage {
        <<interface>>
    }

    class IEvent {
        <<interface>>
    }

    class IProcessMessage~TMessage~ {
        <<interface>>
    }

    class IProcessMessageAsync~TMessage~ {
        <<interface>>
    }

    class IHandle~TEvent~ {
        <<interface>>
        +Handle(TEvent message) void
    }

    class IHandleAsync~TEvent~ {
        <<interface>>
        +HandleAsync(TEvent message) Task
    }

    class IExecute~TCommand~ {
        <<interface>>
        +Execute(TCommand message) void
    }

    class IEventAggregator {
        <<interface>>
        +PublishEvent~TEvent~(TEvent event) void
    }

    class EventAggregator

    class Command {
        <<abstract>>
        +string Name
        +CommandTrigger Trigger
        +bool SendUpdatesToClient
    }

    class CommandModel {
        +string Name
        +Command Body
        +CommandPriority Priority
        +CommandStatus Status
        +DateTime QueuedAt
        +DateTime? StartedAt
        +DateTime? EndedAt
    }

    class IManageCommandQueue {
        <<interface>>
    }

    class CommandQueueManager {
        +Push(Command command, CommandPriority priority, CommandTrigger trigger) CommandModel
        +All() List~CommandModel~
    }

    class CommandQueue
    class CommandExecutor

    class ICommandRepository {
        <<interface>>
    }
    class CommandRepository
    class ICommandResultReporter {
        <<interface>>
    }
    class CommandResultReporter

    class ITaskManager {
        <<interface>>
    }
    class TaskManager
    class Scheduler
    class ScheduledTask {
        +string TypeName
        +int Interval
        +DateTime LastExecution
        +DateTime LastStartTime
    }

    class IBroadcastSignalRMessage {
        <<interface>>
        +bool IsConnected
        +BroadcastMessage(SignalRMessage message) Task
    }

    class SignalRMessageBroadcaster
    class MessageHub
    class SignalRMessage {
        +string Name
        +object Body
        +ModelAction Action
    }

    IMessage <|-- IEvent
    IMessage <|.. CommandModel
    IProcessMessage~TMessage~ <|-- IHandle~TEvent~
    IProcessMessageAsync~TMessage~ <|-- IHandleAsync~TEvent~
    IProcessMessage~TMessage~ <|-- IExecute~TCommand~

    IEventAggregator <|.. EventAggregator
    IManageCommandQueue <|.. CommandQueueManager
    ICommandRepository <|.. CommandRepository
    ICommandResultReporter <|.. CommandResultReporter
    ITaskManager <|.. TaskManager
    IBroadcastSignalRMessage <|.. SignalRMessageBroadcaster

    CommandQueueManager --> CommandQueue : enqueues
    CommandQueueManager --> ICommandRepository : persists
    CommandExecutor --> IManageCommandQueue : dequeues
    CommandExecutor ..> IExecute~TCommand~ : invokes
    CommandExecutor --> IEventAggregator : publishes CommandExecutedEvent
    TaskManager --> IManageCommandQueue : schedules commands
    TaskManager ..> ScheduledTask : persists intervals
    Scheduler --> TaskManager : polls pending tasks
    SignalRMessageBroadcaster --> MessageHub : sends via SignalR
    SignalRMessageBroadcaster ..> SignalRMessage
```

---

## 2. Flujo de Ejecución de Comandos y Notificación en Tiempo Real

```mermaid
sequenceDiagram
    participant API as "CommandController / Scheduler"
    participant Queue as "CommandQueueManager"
    participant Repo as "CommandRepository"
    participant Exec as "CommandExecutor"
    participant Handler as "IExecute~TCommand~"
    participant Bus as "EventAggregator"
    participant Hub as "SignalRMessageBroadcaster / MessageHub"
    participant UI as "Frontend (SignalR)"

    API->>Queue: Push(command, priority, trigger)
    Queue->>Repo: Insert(CommandModel)
    Queue->>Bus: PublishEvent(CommandUpdatedEvent)
    Exec->>Queue: GetNextCommand()
    Exec->>Handler: Execute(command)
    Handler-->>Bus: PublishEvent(ModelEvent / DomainEvent)
    Exec->>Bus: PublishEvent(CommandExecutedEvent)
    Bus->>Hub: Handle(event)
    Hub->>UI: BroadcastMessage(SignalRMessage)
```

---

## 3. Reglas y Patrones Clave

- **Orden de manejadores:** Los suscriptores a `IEventAggregator` pueden decorar implementaciones de `IHandle<TEvent>` con `[EventHandleOrder(EventHandleOrder.First / Last)]` para garantizar precedencia entre listeners.
- **Sincronización asíncrona vs síncrona:** `IHandle<TEvent>` se ejecuta de forma síncrona dentro del flujo de publicación; `IHandleAsync<TEvent>` permite tareas asíncronas (ej. `TaskManager : IHandleAsync<ConfigSavedEvent>`).
- **Trazabilidad de comandos:** Los trabajos de larga duración (`RssSyncCommand`, `RefreshMovieCommand`, `MoviesSearchCommand`, `ManualImportCommand`, `RefreshMonitoredDownloadsCommand`, `ProcessMonitoredDownloadsCommand`) heredan de `Command` y tienen su ejecutor `IExecute<TCommand>` en el módulo dueño del dominio.
- **Limpieza automática:** `CleanupCommandMessagingService` y `MessagingCleanupCommand` depuran comandos antiguos de la tabla `Commands`.
