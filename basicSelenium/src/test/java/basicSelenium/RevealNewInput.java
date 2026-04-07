package basicSelenium;

import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;

import java.time.Duration;

public class RevealNewInput {

    public static void main(String[] args) {

        ChromeDriver driver = new ChromeDriver();
        driver.manage().window().maximize();
        driver.get("https://www.selenium.dev/selenium/web/dynamic.html");

        
        driver.findElement(By.cssSelector("input#reveal")).click();
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        WebElement inputBox = wait.until(
        ExpectedConditions.visibilityOfElementLocated(By.id("revealed")));

        inputBox.sendKeys("Selenium!");

        System.out.println("Text entered successfully!");

        driver.quit();
    }
}