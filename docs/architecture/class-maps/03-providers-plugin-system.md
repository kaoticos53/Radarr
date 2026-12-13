# 03 — Mapa de Clases: Sistema de Providers (`ThingiProvider`)

Cobertura: infraestructura genérica de plugins configurables en [`src/NzbDrone.Core/ThingiProvider`](../../../src/NzbDrone.Core/ThingiProvider) y sus cinco familias de implementación (`Indexers`, `Download`, `ImportLists`, `Notifications`, `Extras/Metadata`).

---

## 1. Núcleo Genérico (`NzbDrone.Core.ThingiProvider`)

```mermaid
classDiagram
    class ModelBase {
        <<abstract>>
        +int Id
    }

    class ProviderDefinition {
        <<abstract>>
        +string Name
        +string ImplementationName
        +string Implementation
        +string ConfigContract
        +bool Enable
        +IProviderConfig Settings
        +HashSet~int~ Tags
    }

    class IProviderConfig {
        <<interface>>
    }

    class NullConfig

    class ProviderMessage {
        +string Message
        +ProviderMessageType Type
    }

    class IProvider {
        <<interface>>
        +string Name
        +Type ConfigContract
        +ProviderMessage Message
        +IEnumerable~ProviderDefinition~ DefaultDefinitions
        +ProviderDefinition Definition
        +ValidationResult Test()
        +object RequestAction(string stage, IDictionary~string, string~ query)
    }

    class IProviderRepository~TProvider~ {
        <<interface>>
    }

    class ProviderRepository~TProviderDefinition~

    class IProviderFactory~TProvider, TProviderDefinition~ {
        <<interface>>
        +All() List~TProviderDefinition~
        +Active() List~TProviderDefinition~
        +GetDefaultDefinitions() IEnumerable~TProviderDefinition~
        +GetPresetDefinitions(TProviderDefinition definition) IEnumerable~TProviderDefinition~
        +GetAvailableProviders() List~TProvider~
        +Test(TProviderDefinition definition) ValidationResult
        +Create(TProviderDefinition definition) TProviderDefinition
        +Update(TProviderDefinition definition) TProviderDefinition
        +Delete(int id) void
    }

    class ProviderFactory~TProvider, TProviderDefinition~ {
        <<abstract>>
        #List~TProvider~ _providers
    }

    ModelBase <|-- ProviderDefinition
    IProviderConfig <|.. NullConfig
    ProviderDefinition --> IProviderConfig : Settings
    IProvider ..> ProviderDefinition : Definition
    IProvider ..> ProviderMessage : Message
    IProviderRepository~TProvider~ <|.. ProviderRepository~TProviderDefinition~
    IProviderFactory~TProvider, TProviderDefinition~ <|.. ProviderFactory~TProvider, TProviderDefinition~
    ProviderFactory~TProvider, TProviderDefinition~ --> IProviderRepository~TProvider~
    ProviderFactory~TProvider, TProviderDefinition~ --> IProvider : manages instances
```

---

## 2. Las Cinco Familias de Proveedores

```mermaid
classDiagram
    class IProvider {
        <<interface>>
    }

    class IIndexer {
        <<interface>>
    }
    class IndexerBase~TSettings~ {
        <<abstract>>
    }
    class HttpIndexerBase~TSettings~ {
        <<abstract>>
    }
    class IIndexerRequestGenerator {
        <<interface>>
    }
    class IProcessIndexerResponse {
        <<interface>>
    }

    class IDownloadClient {
        <<interface>>
    }
    class DownloadClientBase~TSettings~ {
        <<abstract>>
    }
    class UsenetClientBase~TSettings~ {
        <<abstract>>
    }
    class TorrentClientBase~TSettings~ {
        <<abstract>>
    }

    class IImportList {
        <<interface>>
    }
    class ImportListBase~TSettings~ {
        <<abstract>>
    }
    class HttpImportListBase~TSettings~ {
        <<abstract>>
    }
    class IImportListRequestGenerator {
        <<interface>>
    }
    class IParseImportListResponse {
        <<interface>>
    }

    class INotification {
        <<interface>>
    }
    class NotificationBase~TSettings~ {
        <<abstract>>
    }
    class NotificationService

    class IMetadata {
        <<interface>>
    }
    class MetadataBase~TSettings~ {
        <<abstract>>
    }
    class MetadataService

    IProvider <|-- IIndexer
    IIndexer <|.. IndexerBase~TSettings~
    IndexerBase~TSettings~ <|-- HttpIndexerBase~TSettings~
    HttpIndexerBase~TSettings~ --> IIndexerRequestGenerator
    HttpIndexerBase~TSettings~ --> IProcessIndexerResponse

    IProvider <|-- IDownloadClient
    IDownloadClient <|.. DownloadClientBase~TSettings~
    DownloadClientBase~TSettings~ <|-- UsenetClientBase~TSettings~
    DownloadClientBase~TSettings~ <|-- TorrentClientBase~TSettings~

    IProvider <|-- IImportList
    IImportList <|.. ImportListBase~TSettings~
    ImportListBase~TSettings~ <|-- HttpImportListBase~TSettings~
    HttpImportListBase~TSettings~ --> IImportListRequestGenerator
    HttpImportListBase~TSettings~ --> IParseImportListResponse

    IProvider <|-- INotification
    INotification <|.. NotificationBase~TSettings~
    NotificationService --> INotification : dispatches events

    IProvider <|-- IMetadata
    IMetadata <|.. MetadataBase~TSettings~
    MetadataService --> IMetadata : manages extra files
```

---

## 3. Resumen por Familia (Definición, Fábrica, Repositorio y Controlador V3)

| Familia | Interface / Base | Definition | Factory & Repository | Controlador API V3 |
| ------- | ---------------- | ---------- | -------------------- | ------------------ |
| **Indexers** | `IIndexer` / `HttpIndexerBase<TSettings>` | `IndexerDefinition` | `IndexerFactory`, `IndexerRepository` | `IndexerController` |
| **DownloadClients** | `IDownloadClient` / `UsenetClientBase<T>` / `TorrentClientBase<T>` | `DownloadClientDefinition` | `DownloadClientFactory`, `DownloadClientRepository` | `DownloadClientController` |
| **ImportLists** | `IImportList` / `HttpImportListBase<TSettings>` | `ImportListDefinition` | `ImportListFactory`, `ImportListRepository` | `ImportListController` |
| **Notifications** | `INotification` / `NotificationBase<TSettings>` | `NotificationDefinition` | `NotificationFactory`, `NotificationRepository` | `NotificationController` |
| **Metadata** | `IMetadata` / `MetadataBase<TSettings>` | `MetadataDefinition` | `MetadataFactory`, `MetadataRepository` | `MetadataController` |

### Exposición en API V3 y Esquema Dinámico de UI
- Cada controlador hereda de `ProviderControllerBase<TProviderResource, TBulkProviderResource, TProvider, TProviderDefinition>`, exponiendo automáticamente endpoints de esquema (`/schema`), prueba (`/test`, `/testall`), acciones (`/action/{name}`) y operaciones en lote (`/bulk`).
- Las propiedades de cada `IProviderConfig` decoradas con `[FieldDefinition]` son serializadas por `SchemaBuilder` y `FieldMapping` en `Radarr.Http.ClientSchema` para renderizar formularios dinámicos en React sin hardcodear cada proveedor en la UI.
- En persistencia, `ProviderSettingConverter` serializa/deserializa la propiedad polimórfica `Settings` según `ConfigContract`.
