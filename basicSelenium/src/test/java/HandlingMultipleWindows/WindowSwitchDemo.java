package HandlingMultipleWindows;

import java.time.Duration;
import java.util.Iterator;
import java.util.Set;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;

public class WindowSwitchDemo {

	public static void main(String[] args) {
		WebDriver driver=new ChromeDriver();
		driver.manage().window().maximize();
		driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
		
		driver.get("https://demoqa.com/browser-windows");
		String parentwindow=driver.getWindowHandle();
		System.out.println(parentwindow);
		
		Set <String> allwindowhandles=driver.getWindowHandles();
		System.out.println("Count of windows: "+allwindowhandles.size());
		
		driver.findElement(By.id("windowButton")).click();
		
		Set <String> newallwindowhandles=driver.getWindowHandles();
		System.out.println("New Count of windows: "+newallwindowhandles.size());
		
		String ParentHandle = driver.getWindowHandle();
		System.out.println("Parent Window:"+ParentHandle);
		
		Iterator<String>iterator = newallwindowhandles.iterator();
		String mainWindow=iterator.next();
		String childWindow=iterator.next();
		System.out.println("Parent Window :"+mainWindow);
		System.out.println("Child Window :"+childWindow);
		
		 driver.switchTo().window(childWindow);
		 WebElement text=driver.findElement(By.id("sampleHeading"));
		 System.out.println("Chile_Title:"+text.getText());

	        driver.close();
	        
	        driver.switchTo().window(ParentHandle);
	        System.out.println("Parent Title:"+driver.getTitle());
	        
	        driver.quit();
	}

}