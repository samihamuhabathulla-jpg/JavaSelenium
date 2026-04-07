package basicSelenium;
import java.time.Duration;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
public class DemoProduct {
	public static void main(String[]args) {
		WebDriver driver=new ChromeDriver();
		driver.manage().window().maximize();
		driver.get("https://www.demoblaze.com/");
		 WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
		 driver.findElement(By.id("login")).click();
		 WebElement username = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("loginusername")));
		 username.sendKeys("samiha"); 
	      driver.findElement(By.id("loginpassword")).sendKeys("12345");
	      driver.findElement(By.xpath("//button[text()='Log in']")).click();
	      WebElement userDisplay = wait.until( ExpectedConditions.visibilityOfElementLocated(By.id("nameofuser")));
	      System.out.println("Login Successful: " + userDisplay.getText());

	        driver.quit();
	    }

}
