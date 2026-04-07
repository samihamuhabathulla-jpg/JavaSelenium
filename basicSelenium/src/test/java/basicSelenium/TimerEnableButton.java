package basicSelenium;
import java.time.Duration;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class TimerEnableButton {
	 public static void main(String[] args) {
	        WebDriver driver = new ChromeDriver();
	        driver.get("https://omayo.blogspot.com/");
	        driver.manage().window().maximize();
	        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
	        wait.until(ExpectedConditions.elementToBeClickable(By.id("enableAfter")));
	        driver.findElement(By.id("enableAfter")).click();
	        
          System.out.println("Button is enabled and clicked!");
	        driver.quit();
	 }
}

