package configserver;


import com.example.ConfigServerApplication;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(classes = ConfigServerApplication.class) // <-- préciser la classe principale
class ConfigServerApplicationTests {

    @Test
    void contextLoads() {
    }
}

