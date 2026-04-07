package basicSelenium;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;

import java.time.Duration;
public class WaitVisibilityExample {
	public static void main(String[]args) {
		ChromeDriver driver = new ChromeDriver();
		driver.manage().window().maximize();
		driver.get("https://www.leafground.com/waits.xhtml");
		driver.findElement(By.xpath("//span[text()='click']")).click();
		WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        WebElement visibleButton = wait.until(
                ExpectedConditions.visibilityOfElementLocated(
                        By.xpath("//span[text()='I am here']"))
        );
        System.out.println("Button appeared: " + visibleButton.getText());

        driver.quit();
    }
}