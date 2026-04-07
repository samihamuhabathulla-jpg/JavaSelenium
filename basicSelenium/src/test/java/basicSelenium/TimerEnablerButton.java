package basicSelenium;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;

import java.time.Duration;
public class TimerEnablerButton {
	public static void main(String[]args) {
	WebDriver driver = new ChromeDriver();
    driver.get("https://omayo.blogspot.com/");
    driver.manage().window().maximize();
    WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    WebElement timerButton = driver.findElement(By.id("enableAfter"));
    wait.until(ExpectedConditions.elementToBeClickable(timerButton));
    timerButton.click();

    System.out.println("Clicked using WebElement!");

    driver.quit();
}
}    

	
