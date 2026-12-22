/* Extra tracks push themselves into TRACK_DEFS. L(english, french) marks a text in both languages. */
const TRACK_DEFS = [];
const L = (en, fr) => ({ en, fr });

/*
 * All lessons live here. Step types:
 *   learn {h,p,code}         a short idea
 *   pick  {q,code,o,w}       multiple choice, the FIRST option is correct (shuffled on screen)
 *   fill  {q,code,a,x,w}     § marks a blank; a = answers in order, x = decoys
 *   order {q,a,w}            tap lines into the right order
 *   match {q,a}              pairs
 *   bug   {q,code,b,w}       tap the broken line (b = index)
 *   req   {q,code,m,p,mo,po,res,w}  build the HTTP request that hits the endpoint
 * To add a lesson, add an object. The map redraws itself.
 */
const WORLDS = [
{
  id: 'roots', name: 'Foundations', sub: 'What Spring Boot does for you', boss: 'Boilerplate',
  taunt: 'Setup, starters and project structure, under pressure.',
  levels: [
  { name: 'First launch', steps: [
    { t:'learn', h:'Spring is a toolbox. Boot fills it.', p:'Spring gives Java apps web, data and security tools. Spring Boot sets those tools up with sensible defaults, so you write features and not setup.' },
    { t:'pick', q:'What does Spring Boot add on top of Spring?', o:['Ready-made setup with sensible defaults','A new language that replaces Java','A visual editor for building screens','A paid server that hosts your app'], w:'Boot is still Spring. It removes most of the setup work.' },
    { t:'learn', h:'One main method starts it all', p:'`@SpringBootApplication` marks the starting class. `SpringApplication.run` wakes everything up, including a web server inside your app.', code:'@SpringBootApplication\npublic class GardenApp {\n  public static void main(String[] args) {\n    SpringApplication.run(GardenApp.class, args);\n  }\n}' },
    { t:'fill', q:'Bring this app to life.', code:'§\npublic class GardenApp {\n  public static void main(String[] args) {\n    SpringApplication.§(GardenApp.class, args);\n  }\n}', a:['@SpringBootApplication','run'], x:['@Main','launch'], w:'The annotation marks the class and `run` starts it.' },
    { t:'pick', q:'Where does the web server come from?', o:['It is embedded inside your app','You install Tomcat separately first','The browser provides it','Maven keeps one running online'], w:'Tomcat ships as a dependency, so running the app runs the server.' },
    { t:'order', q:'What happens when you start the app?', a:['main() runs','SpringApplication.run() is called','Spring creates your beans','The web server starts listening'], w:'Beans are made first, then the server opens its door.' },
  ]},
  { name: 'Starters and auto-configuration', steps: [
    { t:'learn', h:'Starters bundle what you need', p:'One starter brings every library a feature needs, in versions that work together. Want a web app? Add one dependency.', code:'<dependency>\n  <groupId>org.springframework.boot</groupId>\n  <artifactId>spring-boot-starter-webmvc</artifactId>\n</dependency>' },
    { t:'match', q:'Match each starter to its job.', a:[['starter-webmvc','REST APIs'],['starter-data-jpa','Databases'],['starter-security','Login and roles'],['starter-validation','Checking input']] },
    { t:'pick', q:'Why do your starters usually have no version number?', o:['The Spring Boot parent picks matching versions','Maven always takes the newest version','Starters never change','The version is hidden in the main class'], w:'`spring-boot-starter-parent` manages versions so libraries fit together.' },
    { t:'learn', h:'Boot looks at what you packed', p:'Auto-configuration checks your dependencies. It sees a database driver and JPA, so it prepares a database connection. If you define your own version, Boot steps back.' },
    { t:'pick', q:'You define your own `DataSource` bean. What does auto-configuration do?', o:['It backs off and uses yours','It crashes the app','It deletes your bean','It creates two and picks one at random'], w:'Most auto-configuration only applies when you have not defined the bean yourself.' },
    { t:'fill', q:'Add the web starter.', code:'<dependency>\n  <groupId>org.springframework.§</groupId>\n  <artifactId>spring-boot-§-webmvc</artifactId>\n</dependency>', a:['boot','starter'], x:['web','plugin'], w:'In Spring Boot 4 the name is `starter-webmvc`. Older projects say `starter-web`.' },
  ]},
  { name: 'Project structure', steps: [
    { t:'learn', h:'Everything has a place', p:'Java code goes in `src/main/java`. Settings and web files go in `src/main/resources`. Tests go in `src/test/java`. `pom.xml` lists your dependencies.' },
    { t:'match', q:'Where does each thing live?', a:[['Controllers','src/main/java'],['application.properties','src/main/resources'],['Dependencies','pom.xml'],['Test classes','src/test/java']] },
    { t:'learn', h:'Spring scans downwards', p:'Spring looks for your classes in the main class package and every package below it. Put code outside, and Spring never sees it.', code:'com.garden\n  GardenApp.java      // start here\n  plants/\n    PlantController   // found\ncom.other\n  LostController      // not found' },
    { t:'pick', q:'The main class is in `com.garden`. Which class will Spring NOT find by default?', o:['com.shop.CartController','com.garden.web.HomeController','com.garden.plants.seeds.SeedService','com.garden.PlantService'], w:'`com.shop` is not under `com.garden`, so the scan misses it.' },
    { t:'pick', q:'Which command runs the app with the Maven wrapper on a Mac?', o:['./mvnw spring-boot:run','java start spring','npm run spring','./spring --go'], w:'On Windows it is `mvnw.cmd spring-boot:run`.' },
    { t:'pick', q:'Why use `mvnw` and not `mvn`?', o:['It downloads the right Maven for you','It runs without Java','It skips compiling','It only works on Windows'], w:'The wrapper means nobody has to install Maven by hand.' },
  ]},
  ]
},
{
  id: 'beans', name: 'Dependency injection', sub: 'Beans and how they connect', boss: 'Tight Coupling',
  taunt: 'Untangle a codebase that builds everything with new.',
  levels: [
  { name: 'Beans', steps: [
    { t:'learn', h:'A bean is an object Spring looks after', p:'Normally you write `new`. With Spring, the container creates the object, keeps it and hands it out. That object is called a bean.' },
    { t:'pick', q:'What is a Spring bean?', o:['An object created and managed by Spring','Any class in your project','A row in the database','A type of config file'], w:'If Spring made it and manages it, it is a bean.' },
    { t:'learn', h:'Label the class, get a bean', p:'`@Component` is the general label. `@Service`, `@Repository` and `@Controller` are the same idea with a clearer job title.', code:'@Service\npublic class WateringService {\n  public String water() {\n    return "splash";\n  }\n}' },
    { t:'match', q:'Give each class the right label.', a:[['Business rules','@Service'],['Database access','@Repository'],['JSON endpoints','@RestController'],['Anything else','@Component']] },
    { t:'fill', q:'Make this class a bean that holds business logic.', code:'§\npublic class HarvestService {\n  public int count() { return 12; }\n}', a:['@Service'], x:['@Entity','@Override','@Bean'], w:'`@Bean` goes on methods. `@Service` goes on classes.' },
    { t:'pick', q:'How many copies of a bean does Spring make by default?', o:['One, shared by everyone','One per request','One per user','A new one every time'], w:'The default scope is singleton, so do not store per-user data in fields.' },
  ]},
  { name: 'Constructor injection', steps: [
    { t:'learn', scene:'inject', h:'Ask, and Spring delivers', p:'Think of a restaurant. The chef does not grow tomatoes, they arrive. Your class lists what it needs in the constructor, and Spring brings it. That is dependency injection.', code:'@Service\npublic class SaladService {\n  private final TomatoRepository tomatoes;\n\n  public SaladService(TomatoRepository tomatoes) {\n    this.tomatoes = tomatoes;\n  }\n}' },
    { t:'pick', q:'With one constructor, do you need `@Autowired` on it?', o:['No, Spring uses it automatically','Yes, always','Only in controllers','Only in tests'], w:'With a single constructor Spring knows what to do.' },
    { t:'bug', q:'This crashes with a NullPointerException. Tap the bad line.', code:['@RestController','public class SaladController {','  private final SaladService service = new SaladService(null);','','  @GetMapping("/salad")','  public String get() { return service.make(); }','}'], b:2, w:'Using `new` skips Spring, so nothing gets injected. Ask for it in the constructor.' },
    { t:'pick', q:'Why is constructor injection preferred over field injection?', o:['Fields can be final, and tests are easy','It is the only one that works','It makes the app start twice as fast','It hides the dependencies'], w:'You see every dependency, and in a test you simply pass a fake one.' },
    { t:'order', q:'Build a class with constructor injection.', a:['@Service','public class SoupService {','private final PotService pot;','public SoupService(PotService pot) {','this.pot = pot; } }'], w:'Label, class, field, constructor, assign.' },
    { t:'pick', q:'“Inversion of control” means…', o:['Spring creates and connects your objects, not you','The user controls the server','Methods run from bottom to top','Child classes control parents'], w:'You give up the job of wiring. The container does it.' },
  ]},
  { name: '@Bean and @Qualifier', steps: [
    { t:'learn', h:'Not your class? Use @Bean', p:'You cannot put `@Service` on a class from a library. Write a method that returns it, inside a `@Configuration` class.', code:'@Configuration\npublic class ClockConfig {\n  @Bean\n  public Clock clock() {\n    return Clock.systemUTC();\n  }\n}' },
    { t:'fill', q:'Turn `Clock` into a bean.', code:'§\npublic class ClockConfig {\n  §\n  public Clock clock() {\n    return Clock.systemUTC();\n  }\n}', a:['@Configuration','@Bean'], x:['@Service','@Entity'], w:'Class gets `@Configuration`, method gets `@Bean`.' },
    { t:'pick', q:'When do you choose `@Bean` over `@Component`?', o:['When the class comes from a library','When the class is very small','When you want it faster','When it has no methods'], w:'You cannot edit library code, so you create the object in a method.' },
    { t:'learn', h:'Two candidates, one type', p:'If two beans fit the same type, Spring cannot choose and the app stops. `@Primary` sets a default. `@Qualifier` names the exact one.', code:'public Kitchen(@Qualifier("gasOven") Oven oven) {\n  this.oven = oven;\n}' },
    { t:'pick', q:'The app fails: “expected single matching bean but found 2”. What fixes it?', o:['@Primary or @Qualifier','@Transactional','A bigger heap','Restarting the app'], w:'Tell Spring which bean you want.' },
    { t:'match', q:'Match the annotation to its meaning.', a:[['@Primary','Default choice'],['@Qualifier','Pick by name'],['@Bean','Method makes a bean'],['@Configuration','Class full of @Bean methods']] },
  ]},
  ]
},
{
  id: 'web', name: 'Web APIs', sub: 'Controllers and HTTP requests', boss: 'Error 404',
  taunt: 'Every request must find its endpoint.',
  levels: [
  { name: 'Endpoints', steps: [
    { t:'learn', scene:'request', h:'Controllers handle requests', p:'`@RestController` says “this class answers web requests”. `@GetMapping` says which address. What you return goes to the caller, objects become JSON.', code:'@RestController\npublic class HelloController {\n  @GetMapping("/hello")\n  public String hello() {\n    return "Hello!";\n  }\n}' },
    { t:'req', q:'Get the app to say hello.', code:'@RestController\nclass HelloController {\n  @GetMapping("/hello")\n  String hello() { return "Hello!"; }\n}', m:'GET', p:'/hello', mo:['GET','POST','DELETE'], po:['/hello','/HelloController','/'], res:'200 OK\nHello!', w:'Method and path must both match the annotation.' },
    { t:'match', q:'Match each HTTP method to its action.', a:[['GET','Read'],['POST','Create'],['PUT','Replace'],['DELETE','Remove']] },
    { t:'fill', q:'Make this class serve JSON.', code:'§\npublic class PlantController {\n  §("/plants")\n  public List<Plant> all() {\n    return service.findAll();\n  }\n}', a:['@RestController','@GetMapping'], x:['@Repository','@PostMapping'], w:'Reading a list is a GET.' },
    { t:'pick', q:'`@RestController` is a shortcut for…', o:['@Controller + @ResponseBody','@Service + @GetMapping','@Component + @Entity','@Bean + @Rest'], w:'`@ResponseBody` means “send the return value itself”, not a page name.' },
    { t:'pick', q:'A method returns a `Plant` object. What does the caller receive?', o:['JSON','The Java class file','The text “Plant@4f2a”','An HTML table'], w:'Jackson, included in the web starter, converts it.' },
  ]},
  { name: 'Path and query values', steps: [
    { t:'learn', scene:'params', h:'Values inside the path', p:'Curly braces catch part of the address. `@PathVariable` puts it in your parameter. Use it to point at one thing.', code:'@GetMapping("/plants/{id}")\npublic Plant one(@PathVariable Long id) {\n  return service.find(id);\n}' },
    { t:'req', q:'Fetch plant number 7.', code:'@RestController\n@RequestMapping("/plants")\nclass PlantController {\n  @GetMapping("/{id}")\n  Plant one(@PathVariable Long id) { ... }\n}', m:'GET', p:'/plants/7', mo:['GET','PUT','POST'], po:['/plants/7','/plants/{id}','/plants?id=7','/7'], res:'200 OK\n{ "id": 7, "name": "Basil" }', w:'The class path `/plants` joins the method path `/{id}`.' },
    { t:'learn', h:'Values after the question mark', p:'`@RequestParam` reads `?color=red`. Use it to filter, search or sort. You can make it optional or give it a default.', code:'@GetMapping("/plants")\npublic List<Plant> find(\n    @RequestParam(defaultValue = "green") String color) {\n  return service.byColor(color);\n}' },
    { t:'req', q:'Ask for the red plants only.', code:'@GetMapping("/plants")\nList<Plant> find(@RequestParam String color) { ... }', m:'GET', p:'/plants?color=red', mo:['GET','POST'], po:['/plants?color=red','/plants/red','/plants/color/red'], res:'200 OK\n[ { "name": "Chili" }, { "name": "Rose" } ]', w:'`@RequestParam` reads what comes after the `?`.' },
    { t:'pick', q:'`/orders/42` finds order 42. Which annotation reads the 42?', o:['@PathVariable','@RequestParam','@RequestBody','@Value'], w:'It is part of the path, so `@PathVariable`.' },
    { t:'bug', q:'The id never arrives. Tap the bad line.', code:['@RestController','@RequestMapping("/plants")','class PlantController {','  @GetMapping("/id")','  Plant one(@PathVariable Long id) {','    return service.find(id);','  }','}'], b:3, w:'It needs braces: `"/{id}"`. Without them it is just the word “id”.' },
  ]},
  { name: 'Request bodies and status codes', steps: [
    { t:'learn', scene:'body', h:'JSON in, object out', p:'With POST, data travels in the body. `@RequestBody` unpacks the JSON into a Java object. A `record` is perfect for that.', code:'record NewPlant(String name, String color) {}\n\n@PostMapping("/plants")\npublic Plant add(@RequestBody NewPlant body) {\n  return service.create(body);\n}' },
    { t:'fill', q:'Accept a new plant sent as JSON.', code:'§("/plants")\npublic Plant add(§ NewPlant body) {\n  return service.create(body);\n}', a:['@PostMapping','@RequestBody'], x:['@GetMapping','@PathVariable'], w:'Creating is a POST, and the data is in the body.' },
    { t:'learn', h:'Choose your status code', p:'`ResponseEntity` lets you set the status, headers and body. Created something? Answer 201.', code:'return ResponseEntity\n    .status(HttpStatus.CREATED)\n    .body(plant);' },
    { t:'match', q:'What does each status say?', a:[['200','OK'],['201','Created'],['400','Bad request'],['404','Not found']] },
    { t:'req', q:'Delete plant 3.', code:'@RequestMapping("/plants")\nclass PlantController {\n  @DeleteMapping("/{id}")\n  @ResponseStatus(HttpStatus.NO_CONTENT)\n  void remove(@PathVariable Long id) { ... }\n}', m:'DELETE', p:'/plants/3', mo:['DELETE','GET','POST'], po:['/plants/3','/plants/delete/3','/plants'], res:'204 No Content', w:'The method says “delete”, so the path does not need to.' },
    { t:'pick', q:'You send GET to an address that only has `@PostMapping`. What comes back?', o:['405 Method Not Allowed','200 OK','201 Created','500 Server Error'], w:'The address exists, but not for that method.' },
  ]},
  ]
},
{
  id: 'data', name: 'Data', sub: 'Databases with Spring Data JPA', boss: 'N+1',
  taunt: 'One query becomes a hundred. Keep the data layer under control.',
  levels: [
  { name: 'Entities', steps: [
    { t:'learn', h:'An entity is a table row in Java', p:'`@Entity` maps a class to a table. Each field is a column. `@Id` marks the unique key, and `@GeneratedValue` lets the database number it.', code:'@Entity\npublic class Plant {\n  @Id @GeneratedValue\n  private Long id;\n  private String name;\n}' },
    { t:'fill', q:'Map this class to a table.', code:'§\npublic class Plant {\n  § @GeneratedValue\n  private Long id;\n  private String name;\n}', a:['@Entity','@Id'], x:['@Table','@Key','@Service'], w:'`@Table` is optional. `@Entity` and `@Id` are not.' },
    { t:'match', q:'Java side, database side.', a:[['Class','Table'],['Field','Column'],['Object','Row'],['@Id','Primary key']] },
    { t:'bug', q:'The app refuses to start. Tap the line with the problem.', code:['@Entity','public class Jar {','  private Long id;','  @Column(nullable = false)','  private String label;','  protected Jar() {}','}'], b:2, w:'Every entity needs an `@Id`.' },
    { t:'pick', q:'JPA, Hibernate, Spring Data. Who does what?', o:['JPA is the rules, Hibernate does the work, Spring Data makes it easy','All three are databases','Hibernate is the rules, JPA is the database','Spring Data replaces SQL databases'], w:'JPA is a specification, Hibernate implements it, Spring Data sits on top.' },
    { t:'pick', q:'What else does JPA need on an entity class?', o:['A no-argument constructor','A main method','A toString method','To be final'], w:'Hibernate builds the empty object first, then fills it.' },
  ]},
  { name: 'Repositories', steps: [
    { t:'learn', scene:'layers', h:'Write an interface, get a database', p:'Extend `JpaRepository` and Spring writes the class for you: save, find, delete, count and paging.', code:'public interface PlantRepository\n    extends JpaRepository<Plant, Long> {\n}' },
    { t:'pick', q:'In `JpaRepository<Plant, Long>`, what is `Long`?', o:['The type of the id','The maximum number of rows','The size of the table','The return type of save()'], w:'Entity type first, id type second.' },
    { t:'learn', h:'Method names become queries', p:'Spring reads the name of your method and builds the SQL. No body needed.', code:'List<Plant> findByColor(String color);\nOptional<Plant> findByName(String name);\nlong countByColor(String color);' },
    { t:'fill', q:'Find plants by color, sorted by name.', code:'List<Plant> §Color§NameAsc(String color);', a:['findBy','OrderBy'], x:['selectWhere','SortWith'], w:'`findByColorOrderByNameAsc` reads almost like English.' },
    { t:'match', q:'Which call does which job?', a:[['save(plant)','Insert or update'],['findById(7L)','Optional result'],['findAll()','Every row'],['deleteById(7L)','Remove a row']] },
    { t:'pick', q:'`findById` returns an `Optional`. Why?', o:['The row might not exist','The id might change','It runs in the background','It returns many rows'], w:'Use `orElseThrow()` to handle the missing case clearly.' },
  ]},
  { name: 'Transactions and relations', steps: [
    { t:'learn', h:'Transactions keep data honest', p:'Moving coins takes two steps. If the second fails, the first must be undone. `@Transactional` makes the whole method one unit.', code:'@Transactional\npublic void move(Long from, Long to, int coins) {\n  take(from, coins);\n  give(to, coins);\n}' },
    { t:'pick', q:'A `@Transactional` method throws a RuntimeException halfway. What happens?', o:['Every change is rolled back','The first half is saved','The database locks forever','The method runs again'], w:'Runtime exceptions roll back. Checked ones do not by default.' },
    { t:'learn', h:'Things belong to things', p:'Many plants sit in one garden. The “many” side holds the link, a foreign key column.', code:'@Entity\npublic class Plant {\n  @Id @GeneratedValue Long id;\n\n  @ManyToOne(fetch = FetchType.LAZY)\n  private Garden garden;\n}' },
    { t:'pick', q:'One author has many books. What goes on the `author` field inside `Book`?', o:['@ManyToOne','@OneToMany','@ManyToMany','@OneToOne'], w:'Read it from the class you are in: many books, to one author.' },
    { t:'pick', q:'You load 100 plants, and reading each garden fires another query. This is called…', o:['The N+1 problem','A deadlock','A memory leak','Auto-configuration'], w:'Fix it with a `JOIN FETCH` query or an `@EntityGraph`.' },
    { t:'order', q:'Follow a request down to the data.', a:['Browser sends the request','Controller reads it','Service applies the rules','Repository asks the database'], w:'Controller, service, repository. Each has one job.' },
  ]},
  ]
},
{
  id: 'config', name: 'Configuration', sub: 'Settings and profiles', boss: 'Hardcoded',
  taunt: 'Get every setting and secret out of the source code.',
  levels: [
  { name: 'Properties', steps: [
    { t:'learn', h:'Settings live outside the code', p:'`application.properties` changes behaviour without touching Java. YAML is the same thing with indentation.', code:'server.port=9090\nspring.application.name=garden\ngarden.max-plants=50' },
    { t:'fill', q:'Run the app on port 9090.', code:'§.§=9090', a:['server','port'], x:['spring','tomcat'], w:'Without it, Boot uses 8080.' },
    { t:'pick', q:'“Port 8080 was already in use.” What is the quick fix?', o:['Set a different server.port','Reinstall Java','Delete pom.xml','Remove @SpringBootApplication'], w:'Or stop the other program that is using it.' },
    { t:'learn', h:'Inject a single value', p:'`@Value` reads one setting. The part after the colon is the fallback.', code:'public Shed(@Value("${garden.max-plants:10}") int max) {\n  this.max = max;\n}' },
    { t:'pick', q:'`@Value("${garden.max:10}")`, but `garden.max` is not set. What do you get?', o:['10','0','null','A crash at startup'], w:'After the colon is the default. Without a default, it would crash.' },
    { t:'bug', q:'The setting is never read. Tap the bad line.', code:['@Component','class Shed {','  Shed(@Value("garden.max") String max) {','    System.out.println(max);','  }','}'], b:2, w:'Without `${ }` you get the literal text “garden.max”.' },
  ]},
  { name: 'Typed settings', steps: [
    { t:'learn', h:'Group settings in a record', p:'Many related settings? `@ConfigurationProperties` maps them all to one typed object.', code:'@ConfigurationProperties("mail")\npublic record MailSettings(String host, int port) {}\n\n// mail.host=smtp.garden.tn\n// mail.port=587' },
    { t:'fill', q:'Bind every `mail.*` setting.', code:'@§("§")\npublic record MailSettings(String host, int port) {}', a:['ConfigurationProperties','mail'], x:['Value','host'], w:'The text is the prefix. Add `@ConfigurationPropertiesScan` to your main class so it is found.' },
    { t:'pick', q:'Why choose it over ten `@Value` annotations?', o:['Typed, grouped and easy to validate','It encrypts the values','It is the only way to read YAML','It reloads settings live'], w:'One object, checked once, used anywhere.' },
    { t:'learn', h:'Who wins?', p:'The same setting can come from several places. Command line beats environment variables, which beat your properties file.' },
    { t:'order', q:'Order these from strongest to weakest.', a:['Command line: --server.port=1','Environment: SERVER_PORT=2','application.properties: server.port=3','Built-in default: 8080'], w:'So you can override a packaged app without rebuilding it.' },
    { t:'pick', q:'Which environment variable sets `spring.datasource.url`?', o:['SPRING_DATASOURCE_URL','spring-datasource-url','SpringDatasourceUrl','DATASOURCE.SPRING.URL'], w:'Uppercase, dots become underscores.' },
  ]},
  { name: 'Profiles', steps: [
    { t:'learn', h:'One app, several environments', p:'At home you use a small test database, in production a real one. Put each setup in its own file and choose at startup.', code:'application.properties       // always\napplication-dev.properties   // dev only\napplication-prod.properties  // prod only' },
    { t:'pick', q:'How do you switch on the `dev` profile?', o:['spring.profiles.active=dev','server.mode=dev','@EnableDev','Rename main() to dev()'], w:'As a setting, an environment variable or a command line argument.' },
    { t:'fill', q:'Create this bean only in development.', code:'@Component\n§("§")\nclass FakeMailSender implements MailSender { }', a:['@Profile','dev'], x:['@Primary','all'], w:'In production Spring skips the class entirely.' },
    { t:'pick', q:'Where should a production database password go?', o:['An environment variable or secret store','application.properties on GitHub','A comment in the main class','The README'], w:'Anything pushed to Git should be considered public.' },
    { t:'match', q:'Pick the right tool.', a:[['One setting','@Value'],['A group','@ConfigurationProperties'],['An environment','@Profile'],['A secret','Environment variable']] },
    { t:'pick', q:'`server.port` is in both the main file and the active `dev` file. Which wins?', o:['The dev file','The main file','Neither, it crashes','The one edited last'], w:'Profile files override the shared one.' },
  ]},
  ]
},
{
  id: 'thorns', name: 'Error handling', sub: 'Validation and clean failures', boss: 'NullPointer',
  taunt: 'Stop bad input before it takes the app down.',
  levels: [
  { name: 'Validation', steps: [
    { t:'learn', scene:'validate', h:'Never trust incoming data', p:'Put rules on the incoming object and `@Valid` on the parameter. Bad data is stopped before your code runs.', code:'record NewPlant(\n    @NotBlank String name,\n    @Min(1) int height) {}\n\n@PostMapping("/plants")\nPlant add(@Valid @RequestBody NewPlant body) { ... }' },
    { t:'match', q:'Which rule fits?', a:[['Text is required','@NotBlank'],['At least 18','@Min(18)'],['Valid address','@Email'],['3 to 20 letters','@Size']] },
    { t:'bug', q:'Empty names still get in. Tap the line to fix.', code:['record NewPlant(@NotBlank String name) {}','','@PostMapping("/plants")','Plant add(@RequestBody NewPlant body) {','  return service.create(body);','}'], b:3, w:'Without `@Valid`, the rules are never checked.' },
    { t:'pick', q:'Validation fails on a `@Valid @RequestBody`. What does the caller get?', o:['400 Bad Request','200 OK','404 Not Found','201 Created'], w:'The caller sent bad data, so it is a 4xx.' },
    { t:'pick', q:'`@NotNull` or `@NotBlank` for a name?', o:['@NotBlank, because it also rejects ""','@NotNull, because it is stricter','They are identical','Neither works on text'], w:'`@NotNull` lets an empty string pass.' },
    { t:'fill', q:'Check the incoming order.', code:'record Order(\n    @§(1) int quantity,\n    @§ String email) {}', a:['Min','Email'], x:['Max','Valid'], w:'Quantity must be at least 1, and the email must look like one.' },
  ]},
  { name: 'Exception handling', steps: [
    { t:'learn', h:'One safety net for the whole app', p:'Throw a clear exception in the service. A `@RestControllerAdvice` class catches it anywhere and turns it into a clean answer.', code:'@RestControllerAdvice\npublic class ErrorHandler {\n  @ExceptionHandler(PlantNotFound.class)\n  ProblemDetail missing(PlantNotFound e) {\n    return ProblemDetail.forStatusAndDetail(\n        HttpStatus.NOT_FOUND, e.getMessage());\n  }\n}' },
    { t:'fill', q:'Handle errors for every controller.', code:'§\nclass ErrorHandler {\n  §(PlantNotFound.class)\n  ProblemDetail missing(PlantNotFound e) { ... }\n}', a:['@RestControllerAdvice','@ExceptionHandler'], x:['@RestController','@Catch'], w:'Advice covers every controller at once.' },
    { t:'pick', q:'No handler, and your code throws a NullPointerException. What does the caller see?', o:['500 Internal Server Error','400 Bad Request','404 Not Found','Nothing, the app shuts down'], w:'5xx means “our fault”. The app keeps running.' },
    { t:'order', q:'Plant 99 does not exist. What happens?', a:['Controller calls the service','Repository returns an empty Optional','Service throws PlantNotFound','ErrorHandler builds a 404 answer'], w:'The controller itself stays clean: no try/catch.' },
    { t:'pick', q:'What is `ProblemDetail`?', o:['A standard format for error answers','A debugging tool','A log file','A database table of errors'], w:'It follows RFC 9457, with title, status and detail.' },
    { t:'pick', q:'Should an error answer include the full stack trace?', o:['No, log it and send a short message','Yes, users like details','Yes, but only on Fridays','Only for 404 errors'], w:'Stack traces reveal how your app is built.' },
  ]},
  { name: 'DTOs', steps: [
    { t:'learn', h:'A DTO shows only what you choose', p:'Return an entity directly, and its password field may go too. A DTO is a small object made just for the answer.', code:'record UserView(Long id, String name) {\n  static UserView of(User u) {\n    return new UserView(u.getId(), u.getName());\n  }\n}' },
    { t:'pick', q:'What is the best reason to return a DTO?', o:['You control exactly what leaves the app','It makes the database smaller','Entities cannot become JSON','It removes the need for a service'], w:'You can also change your tables without breaking the API.' },
    { t:'bug', q:'Which line leaks private data?', code:['@GetMapping("/users/{id}")','public User one(@PathVariable Long id) {','  return users.findById(id).orElseThrow();','}','','record UserView(Long id, String name) {}'], b:1, w:'It returns the whole `User` entity. Return `UserView`.' },
    { t:'match', q:'Which object for which job?', a:[['Table row','Entity'],['API answer','Response DTO'],['Incoming JSON','Request DTO'],['Error answer','ProblemDetail']] },
    { t:'pick', q:'Which Java feature suits DTOs best?', o:['record','enum','interface','abstract class'], w:'Short, unchangeable, and JSON-ready.' },
    { t:'pick', q:'Where should “a garden can hold 50 plants” be checked?', o:['In the service','In the controller','In the DTO','In the main class'], w:'It is a business rule. The controller only handles HTTP.' },
  ]},
  ]
},
{
  id: 'security', name: 'Security', sub: 'Login, roles and passwords', boss: 'Breach',
  taunt: 'Someone is testing your doors. Lock the right ones.',
  levels: [
  { name: 'The filter chain', steps: [
    { t:'learn', h:'Secure by default', p:'With `starter-security` every address needs a login, right away. Then you open the doors you want.', code:'@Bean\nSecurityFilterChain rules(HttpSecurity http) throws Exception {\n  return http\n    .authorizeHttpRequests(a -> a\n      .requestMatchers("/public/**").permitAll()\n      .anyRequest().authenticated())\n    .httpBasic(Customizer.withDefaults())\n    .build();\n}' },
    { t:'pick', q:'You add the security starter and nothing else. What changes?', o:['Every endpoint asks for a login','Nothing until you configure it','Only POST is blocked','The app cannot start'], w:'Secure by default. Boot prints a generated password in the console.' },
    { t:'fill', q:'Open `/public`, lock the rest.', code:'.requestMatchers("/public/**").§()\n.anyRequest().§()', a:['permitAll','authenticated'], x:['denyAll','open'], w:'Specific rules first, `anyRequest` last.' },
    { t:'match', q:'Two different questions.', a:[['Authentication','Who are you?'],['Authorization','What may you do?'],['401','Not logged in'],['403','Logged in, not allowed']] },
    { t:'pick', q:'Where do the security checks run?', o:['In filters, before your controller','Inside each service','In the database','In the browser'], w:'A blocked request never reaches your code.' },
    { t:'pick', q:'A normal user opens an admin page. Which status fits?', o:['403 Forbidden','401 Unauthorized','404 Not Found','500 Server Error'], w:'We know who they are. They just may not enter.' },
  ]},
  { name: 'Passwords', steps: [
    { t:'learn', h:'Never store a real password', p:'Store a hash: a one-way scramble. At login, Spring scrambles the attempt and compares. BCrypt is slow on purpose, to tire attackers.', code:'@Bean\nPasswordEncoder encoder() {\n  return new BCryptPasswordEncoder();\n}\n\nuser.setPassword(encoder.encode(raw));' },
    { t:'pick', q:'Which password belongs in the database?', o:['$2a$10$N9qo8uLOickgx2ZMRZoMye…','MyCat123','TXlDYXQxMjM= (Base64)','321taCyM'], w:'Only the first is a hash. Base64 and reversing can be undone by anyone.' },
    { t:'bug', q:'Find the dangerous line.', code:['public void register(String name, String raw) {','  User u = new User(name);','  u.setPassword(raw);','  users.save(u);','}'], b:2, w:'It should be `encoder.encode(raw)`.' },
    { t:'pick', q:'How do you check a password at login?', o:['encoder.matches(raw, hash)','raw.equals(hash)','encoder.decode(hash)','hash.contains(raw)'], w:'A hash cannot be decoded, so there is no `decode`.' },
    { t:'learn', h:'Spring finds the user through you', p:'`UserDetailsService` has one job: take a username, return the user with its hash and roles.', code:'@Bean\nUserDetailsService users(UserRepository repo) {\n  return name -> repo.findByName(name)\n      .orElseThrow(() -> new UsernameNotFoundException(name));\n}' },
    { t:'order', q:'Follow a login.', a:['User sends name and password','UserDetailsService loads the user','PasswordEncoder compares the hash','Spring remembers who is logged in'], w:'You provide steps 2 and 3 as beans. Spring runs the show.' },
  ]},
  { name: 'Roles, JWT and CORS', steps: [
    { t:'learn', h:'Roles decide what you can do', p:'Protect an address in the filter chain, or a single method with `@PreAuthorize`. Methods need `@EnableMethodSecurity` once.', code:'@PreAuthorize("hasRole(\'ADMIN\')")\npublic void deleteGarden(Long id) { ... }' },
    { t:'fill', q:'Only admins may delete.', code:'§("hasRole(\'§\')")\npublic void deleteGarden(Long id) { ... }', a:['@PreAuthorize','ADMIN'], x:['@Secured','USER'], w:'`hasRole(\'ADMIN\')` looks for the authority `ROLE_ADMIN`.' },
    { t:'learn', h:'A JWT is a signed wristband', p:'After login the server gives a token. The client shows it on every request. The signature proves nobody changed it.', code:'GET /gardens\nAuthorization: Bearer eyJhbGciOi...' },
    { t:'pick', q:'What makes a JWT trustworthy?', o:['Its signature','It is encrypted, so nobody can read it','It is very long','It is stored in the database'], w:'Anyone can read a normal JWT, so never put secrets in it.' },
    { t:'pick', q:'Where does the token go in a request?', o:['The Authorization header','The URL','The page title','The status code'], w:'As `Bearer <token>`. URLs end up in logs and history.' },
    { t:'pick', q:'Your React app on port 3000 is blocked by CORS. Where is it fixed?', o:['On the server, by allowing that origin','In the React CSS','By deleting the browser cookies','By using a longer token'], w:'The server says which websites may call it from a browser.' },
  ]},
  ]
},
{
  id: 'stars', name: 'Production', sub: 'Testing, monitoring and shipping', boss: 'Works on My Machine',
  taunt: 'Test it, monitor it and ship it anywhere.',
  levels: [
  { name: 'Testing', steps: [
    { t:'learn', h:'Small tests first', p:'A service with constructor injection is easy to test. Give it a fake repository from Mockito. No Spring needed, so it is very fast.', code:'@Test\nvoid countsPlants() {\n  var repo = mock(PlantRepository.class);\n  when(repo.count()).thenReturn(3L);\n\n  var service = new PlantService(repo);\n\n  assertEquals(3, service.total());\n}' },
    { t:'order', q:'A good test has a rhythm.', a:['Create the fakes','Say what the fakes return','Call the real method','Check the result'], w:'Arrange, act, assert.' },
    { t:'match', q:'Which test for which job?', a:[['@WebMvcTest','Controllers only'],['@DataJpaTest','Repositories only'],['@SpringBootTest','The whole app'],['Plain JUnit','One class, no Spring']] },
    { t:'learn', scene:'springtest', h:'Knock on the door without a server', p:'`MockMvc` sends pretend requests to your controller and checks the answer.', code:'mvc.perform(get("/plants/7"))\n   .andExpect(status().isOk())\n   .andExpect(jsonPath("$.name").value("Basil"));' },
    { t:'fill', q:'Check that a missing plant gives 404.', code:'mvc.§(get("/plants/99"))\n   .andExpect(status().§());', a:['perform','isNotFound'], x:['send','isOk'], w:'Test the unhappy path too. That is where bugs hide.' },
    { t:'pick', q:'Which annotation puts a fake bean into a Spring test today?', o:['@MockitoBean','@FakeBean','@Autowired','@Primary'], w:'It replaced the older `@MockBean`, which was removed in Spring Boot 4.' },
  ]},
  { name: 'Actuator and logging', steps: [
    { t:'learn', h:'Actuator is a dashboard', p:'Add `starter-actuator` and your app reports on itself. `/actuator/health` says if it is well.', code:'GET /actuator/health\n\n{ "status": "UP" }' },
    { t:'req', q:'Ask the app if it is healthy.', code:'# pom.xml: spring-boot-starter-actuator\n# default settings', m:'GET', p:'/actuator/health', mo:['GET','POST'], po:['/actuator/health','/health/check','/status'], res:'200 OK\n{ "status": "UP" }', w:'Hosting platforms call this to know when to restart you.' },
    { t:'pick', q:'Why not expose every actuator endpoint publicly?', o:['Some reveal settings and internals','They cost money','They only work offline','They slow the browser'], w:'By default only `health` is open over the web.' },
    { t:'learn', h:'Log, do not print', p:'A logger adds time and level, and you can filter it from settings.', code:'private static final Logger log =\n    LoggerFactory.getLogger(PlantService.class);\n\nlog.info("Planted {}", name);' },
    { t:'order', q:'Order log levels from most to least serious.', a:['ERROR','WARN','INFO','DEBUG'], w:'Boot shows INFO and above by default.' },
    { t:'fill', q:'See the SQL detail from your own package.', code:'logging.§.com.garden=§', a:['level','DEBUG'], x:['file','LOUD'], w:'You can set a level per package.' },
  ]},
  { name: 'Packaging and deployment', steps: [
    { t:'learn', scene:'springjar', h:'One file, whole app', p:'Boot packs your code, libraries and server into a single jar. Any machine with Java can run it.', code:'./mvnw package\njava -jar target/garden-1.0.jar' },
    { t:'order', q:'From code to running app.', a:['Write code and tests','./mvnw package','Copy the jar to the server','java -jar garden.jar'], w:'`package` also runs the tests, so a broken build stops here.' },
    { t:'pick', q:'What does the server need to run your jar?', o:['Only Java','Java, Maven and Tomcat','Your IDE','The source code'], w:'Tomcat is already inside the jar.' },
    { t:'learn', h:'Docker packs Java too', p:'A container image includes Java, so the server only needs Docker. Boot can build one without a Dockerfile.', code:'./mvnw spring-boot:build-image\ndocker run -p 8080:8080 garden:1.0' },
    { t:'pick', q:'How do you start the jar with the production profile?', o:['java -jar app.jar --spring.profiles.active=prod','java -prod app.jar','mvn prod','java -jar prod'], w:'Same jar everywhere, different settings.' },
    { t:'match', q:'Command to result.', a:[['spring-boot:run','Run while coding'],['test','Run the tests'],['package','Build the jar'],['build-image','Build a container']] },
  ]},
  ]
},
];

/* Missions: real code you add to this very project. The game calls your running app to check it. */
const LABS = [
{ id:'hello', world:0, name:'Say hello', goal:'Create an endpoint at `/lab/hello` that returns the text `Hello, Spring!`',
  hint:'Create `HelloLab.java` in `src/main/java/com/beanstalk/lab`. You need two annotations: one on the class, one on the method.',
  code:'package com.beanstalk.lab;\n\nimport org.springframework.web.bind.annotation.*;\n\n@RestController\npublic class HelloLab {\n\n  @GetMapping("/lab/hello")\n  public String hello() {\n    return "Hello, Spring!";\n  }\n}',
  async check(call){ const r=await call('GET','/lab/hello'); return r.status===200 && r.text.trim()==='Hello, Spring!'; } },
{ id:'greet', world:2, name:'Greet by name', goal:'`GET /lab/greet/Rayen` should answer `Ahla Rayen!`, for any name.',
  hint:'Put `{name}` in the path and read it with `@PathVariable`.',
  code:'package com.beanstalk.lab;\n\nimport org.springframework.web.bind.annotation.*;\n\n@RestController\npublic class GreetLab {\n\n  @GetMapping("/lab/greet/{name}")\n  public String greet(@PathVariable String name) {\n    return "Ahla " + name + "!";\n  }\n}',
  async check(call){ const n='Bean'+Math.floor(Math.random()*900); const r=await call('GET','/lab/greet/'+n); return r.status===200 && r.text.trim()==='Ahla '+n+'!'; } },
{ id:'add', world:2, name:'Build a calculator', goal:'`GET /lab/add?a=2&b=3` should answer `5`. The sum must come from a `@Service`.',
  hint:'Two `@RequestParam int` parameters. Inject the service in the constructor.',
  code:'package com.beanstalk.lab;\n\nimport org.springframework.stereotype.Service;\nimport org.springframework.web.bind.annotation.*;\n\n@RestController\npublic class AddLab {\n\n  private final Calculator calculator;\n\n  public AddLab(Calculator calculator) {\n    this.calculator = calculator;\n  }\n\n  @GetMapping("/lab/add")\n  public int add(@RequestParam int a, @RequestParam int b) {\n    return calculator.add(a, b);\n  }\n}\n\n@Service\nclass Calculator {\n  int add(int a, int b) {\n    return a + b;\n  }\n}',
  async check(call){ const a=Math.floor(Math.random()*50),b=Math.floor(Math.random()*50); const r=await call('GET',`/lab/add?a=${a}&b=${b}`); return r.status===200 && Number(r.text)===a+b; } },
{ id:'measure', world:2, name:'Receive JSON', goal:'`POST /lab/measure` with `{"word":"bean"}` should answer `{"word":"bean","length":4}`.',
  hint:'Two records: one for what arrives (`@RequestBody`), one for what you send back.',
  code:'package com.beanstalk.lab;\n\nimport org.springframework.web.bind.annotation.*;\n\n@RestController\npublic class MeasureLab {\n\n  record Word(String word) {}\n  record Measured(String word, int length) {}\n\n  @PostMapping("/lab/measure")\n  public Measured measure(@RequestBody Word body) {\n    return new Measured(body.word(), body.word().length());\n  }\n}',
  async check(call){ const w='sprout'.slice(0,2+Math.floor(Math.random()*5)); const r=await call('POST','/lab/measure',{word:w}); const j=JSON.parse(r.text); return j.word===w && j.length===w.length; } },
{ id:'plants', world:3, name:'Store plants', goal:'Save plants in the database. `POST /lab/plants` with `{"name":"Basil"}` stores one, and `GET /lab/plants` lists them all.',
  hint:'Three files: `Plant` (entity), `PlantRepository` (interface) and `PlantLab` (controller).',
  code:'// Plant.java\npackage com.beanstalk.lab;\n\nimport jakarta.persistence.*;\n\n@Entity\npublic class Plant {\n  @Id\n  @GeneratedValue(strategy = GenerationType.IDENTITY)\n  private Long id;\n  private String name;\n\n  public Long getId() { return id; }\n  public String getName() { return name; }\n  public void setName(String name) { this.name = name; }\n}\n\n// PlantRepository.java\npackage com.beanstalk.lab;\n\nimport org.springframework.data.jpa.repository.JpaRepository;\n\npublic interface PlantRepository extends JpaRepository<Plant, Long> {}\n\n// PlantLab.java\npackage com.beanstalk.lab;\n\nimport java.util.List;\nimport org.springframework.web.bind.annotation.*;\n\n@RestController\n@RequestMapping("/lab/plants")\npublic class PlantLab {\n\n  private final PlantRepository plants;\n\n  public PlantLab(PlantRepository plants) {\n    this.plants = plants;\n  }\n\n  @GetMapping\n  public List<Plant> all() {\n    return plants.findAll();\n  }\n\n  @PostMapping\n  public Plant add(@RequestBody Plant plant) {\n    return plants.save(plant);\n  }\n}',
  async check(call){ const n='Plant'+Math.floor(Math.random()*9000); const p=await call('POST','/lab/plants',{name:n}); if(p.status>=300) return false; const r=await call('GET','/lab/plants'); return JSON.parse(r.text).some(x=>x.name===n && x.id!=null); } },
{ id:'missing', world:5, name:'A polite 404', goal:'`GET /lab/plants/999999` should answer with status 404, not 500.',
  hint:'Add a method to `PlantLab`. `orElseThrow` can throw a `ResponseStatusException`.',
  code:'// add to PlantLab.java\n// import org.springframework.http.HttpStatus;\n// import org.springframework.web.server.ResponseStatusException;\n\n@GetMapping("/{id}")\npublic Plant one(@PathVariable Long id) {\n  return plants.findById(id).orElseThrow(() ->\n      new ResponseStatusException(HttpStatus.NOT_FOUND, "No such plant"));\n}',
  async check(call){ const all=await call('GET','/lab/plants'); const list=JSON.parse(all.text); if(!list.length) return false; const ok=await call('GET','/lab/plants/'+list[0].id); const no=await call('GET','/lab/plants/999999'); return ok.status===200 && no.status===404; } },
];

/* Cheat-sheet cards. Each opens when you finish the world with the same index. */
const CARDS = [
  [0,'@SpringBootApplication','Marks the main class. Turns on scanning and auto-configuration.'],
  [0,'Starter','One dependency that brings everything a feature needs.'],
  [0,'./mvnw spring-boot:run','Runs the app while you code.'],
  [1,'@Service','A bean that holds business rules.'],
  [1,'@Component','A general bean.'],
  [1,'@Configuration + @Bean','Create a bean by hand in a method.'],
  [1,'@Qualifier / @Primary','Choose between two beans of the same type.'],
  [2,'@RestController','Answers web requests with JSON.'],
  [2,'@GetMapping / @PostMapping','Connect a method to an address.'],
  [2,'@PathVariable','Reads /plants/7'],
  [2,'@RequestParam','Reads ?color=red'],
  [2,'@RequestBody','Turns incoming JSON into an object.'],
  [3,'@Entity + @Id','Maps a class to a table.'],
  [3,'JpaRepository<T, ID>','save, findById, findAll, deleteById.'],
  [3,'findByName(...)','Spring writes the query from the name.'],
  [3,'@Transactional','All changes succeed, or none do.'],
  [4,'server.port=9090','Changes the port.'],
  [4,'@Value("${key:default}")','Reads one setting.'],
  [4,'@ConfigurationProperties','Reads a group of settings into an object.'],
  [4,'@Profile("dev")','Bean exists only in that environment.'],
  [5,'@Valid','Checks the rules on incoming data.'],
  [5,'@RestControllerAdvice','Handles errors for every controller.'],
  [5,'DTO','A small object made for the API, not the table.'],
  [6,'SecurityFilterChain','Who may open which address.'],
  [6,'BCryptPasswordEncoder','Hashes passwords.'],
  [6,'@PreAuthorize','Protects one method by role.'],
  [7,'@WebMvcTest / @DataJpaTest','Test one slice of the app.'],
  [7,'/actuator/health','Tells you if the app is well.'],
  [7,'java -jar app.jar','Runs the packaged app anywhere with Java.'],
];
